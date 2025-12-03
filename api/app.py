from flask import Flask, request, jsonify, send_file, render_template, send_from_directory
from flask_cors import CORS
import qrcode
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers import (
    SquareModuleDrawer, GappedSquareModuleDrawer, 
    CircleModuleDrawer, RoundedModuleDrawer,
    VerticalBarsDrawer, HorizontalBarsDrawer
)
from PIL import Image
import io
import base64
from datetime import datetime
import os

# Dynamic path determination
# This ensures the app can find the 'frontend' folder regardless of where it's running
base_dir = os.path.abspath(os.path.dirname(__file__))
template_dir = os.path.join(base_dir, '../frontend')
static_dir = os.path.join(base_dir, '../frontend')

app = Flask(__name__, static_folder=static_dir, template_folder=template_dir)
CORS(app)

# In-memory storage (Note: resets on server restart/serverless cold start)
qr_history = []
qr_count = 0

class QRGenerator:
    @staticmethod
    def generate_qr(data, config):
        try:
            # Parse config
            fill_color = config.get('fill_color', '#000000')
            back_color = config.get('back_color', '#FFFFFF')
            size = int(config.get('size', 300))
            style = config.get('style', 'square')
            border = int(config.get('border', 4))
            qr_type = config.get('type', 'url')
            logo = config.get('logo')
            
            # Map style to drawer
            style_map = {
                'square': SquareModuleDrawer(),
                'gapped': GappedSquareModuleDrawer(),
                'circle': CircleModuleDrawer(),
                'rounded': RoundedModuleDrawer(),
                'vertical': VerticalBarsDrawer(),
                'horizontal': HorizontalBarsDrawer()
            }
            
            qr = qrcode.QRCode(
                version=None,
                error_correction=qrcode.constants.ERROR_CORRECT_H,
                box_size=10,
                border=border,
            )
            
            # Add data based on type
            final_data = data
            if qr_type == 'wifi':
                # Ensure data is parsed if it came in as JSON string or dict
                if isinstance(data, str) and data.startswith('{'):
                    import json
                    try:
                        wifi_dict = json.loads(data)
                        final_data = f"WIFI:T:{wifi_dict.get('encryption', 'WPA')};S:{wifi_dict.get('ssid', '')};P:{wifi_dict.get('password', '')};;"
                    except:
                        pass
                
            qr.add_data(final_data)
            qr.make(fit=True)
            
            img = qr.make_image(
                image_factory=StyledPilImage,
                module_drawer=style_map.get(style, SquareModuleDrawer()),
                fill_color=fill_color,
                back_color=back_color
            )
            
            img = img.resize((size, size), Image.Resampling.LANCZOS)
            
            if logo:
                img = QRGenerator.add_logo(img, logo, float(config.get('logo_size', 0.2)))
            
            return img
            
        except Exception as e:
            print(f"Error generating QR: {e}")
            return None
    
    @staticmethod
    def add_logo(qr_img, logo_data, logo_size=0.2):
        try:
            if ',' in logo_data:
                logo_data = logo_data.split(',')[1]
            
            logo_bytes = base64.b64decode(logo_data)
            logo_img = Image.open(io.BytesIO(logo_bytes))
            
            qr_width, qr_height = qr_img.size
            logo_size_px = int(qr_width * logo_size)
            
            logo_img = logo_img.resize((logo_size_px, logo_size_px), Image.Resampling.LANCZOS)
            
            pos = ((qr_width - logo_size_px) // 2, (qr_height - logo_size_px) // 2)
            
            # Create a copy to prevent palette issues
            qr_img = qr_img.convert("RGBA")
            logo_img = logo_img.convert("RGBA")
            
            qr_img.paste(logo_img, pos, logo_img)
            return qr_img
        except Exception as e:
            print(f"Error adding logo: {e}")
            return qr_img

@app.route('/')
def serve_frontend():
    return render_template('index.html')

# Explicitly serve static files for Vercel/Local consistency
@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory(static_dir, filename)

@app.route('/api/generate', methods=['POST'])
def generate_qr():
    try:
        data = request.json
        content = data.get('content', '')
        config = data.get('config', {})
        
        if not content:
            return jsonify({'error': 'No content provided'}), 400
        
        qr_img = QRGenerator.generate_qr(content, config)
        
        if not qr_img:
            return jsonify({'error': 'Failed to generate QR code'}), 500
        
        buffered = io.BytesIO()
        qr_img.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()
        
        global qr_count
        qr_count += 1
        
        history_entry = {
            'id': qr_count,
            'timestamp': datetime.now().isoformat(),
            'content': content[:30] + '...' if len(content) > 30 else content,
            'preview': f"data:image/png;base64,{img_str}" 
        }
        qr_history.append(history_entry)
        if len(qr_history) > 20: qr_history.pop(0)
        
        return jsonify({
            'success': True,
            'qr_code': f"data:image/png;base64,{img_str}",
            'id': qr_count
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    return jsonify({'history': qr_history, 'total': len(qr_history)})

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    return jsonify({
        'total_generated': qr_count,
        'today_count': len([h for h in qr_history 
                           if datetime.fromisoformat(h['timestamp']).date() == datetime.now().date()]),
        'types': { 'url': 0, 'text': 0, 'wifi': 0 } # Simplified for demo
    })

@app.route('/api/templates', methods=['GET'])
def get_templates():
    templates = [
        {'name': 'Corporate', 'fill_color': '#000000', 'back_color': '#FFFFFF', 'style': 'square'},
        {'name': 'Social Media', 'fill_color': '#4267B2', 'back_color': '#F0F2F5', 'style': 'rounded'},
        {'name': 'Eco Friendly', 'fill_color': '#2E7D32', 'back_color': '#E8F5E9', 'style': 'circle'},
        {'name': 'Modern Tech', 'fill_color': '#9C27B0', 'back_color': '#121212', 'style': 'gapped'}
    ]
    return jsonify(templates)

@app.route('/api/download/<format>', methods=['POST'])
def download_qr(format):
    try:
        data = request.json
        qr_data = data.get('qr_data', '')
        if not qr_data or 'base64,' not in qr_data:
            return jsonify({'error': 'Invalid QR data'}), 400
            
        img_data = qr_data.split(',')[1]
        img_bytes = base64.b64decode(img_data)
        buffered = io.BytesIO(img_bytes)
        
        return send_file(
            buffered,
            mimetype=f'image/{format}',
            as_attachment=True,
            download_name=f"qrcode_{datetime.now().strftime('%Y%m%d_%H%M%S')}.{format}"
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)