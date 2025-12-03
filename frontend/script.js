// API Configuration
const API_BASE_URL = '/api';

// Initialize particles
function initParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;
    
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 4 + 2;
        const x = Math.random() * 100;
        const duration = Math.random() * 15 + 15;
        const delay = Math.random() * 15;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${x}%`;
        particle.style.opacity = Math.random() * 0.3 + 0.1;
        particle.style.animationDuration = `${duration}s`;
        particle.style.animationDelay = `${delay}s`;
        
        particlesContainer.appendChild(particle);
    }
}

// Shrinking navbar on scroll
function handleNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}

// Enhanced animations for elements
function animateOnScroll() {
    const elements = document.querySelectorAll('.card, .stat-card, .history-item, .example-card');
    
    elements.forEach(element => {
        const rect = element.getBoundingClientRect();
        const isVisible = (rect.top <= window.innerHeight - 100);
        
        if (isVisible && !element.classList.contains('animated')) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
            element.classList.add('animated');
        }
    });
}

// Show export options
function showExportOptions() {
    const modal = document.getElementById('export-modal');
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeExportModal() {
    const modal = document.getElementById('export-modal');
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// Enhanced generate function CONNECTED TO PYTHON BACKEND
async function enhancedGenerateQRCode() {
    const generateBtn = document.getElementById('generate-btn');
    const originalHTML = generateBtn.innerHTML;
    
    // Validate inputs
    const qrType = document.getElementById('qr-type').value;
    let content = '';
    
    // Handle different QR types
    switch(qrType) {
        case 'wifi':
            const ssid = document.getElementById('wifi-ssid').value.trim();
            const password = document.getElementById('wifi-password').value;
            const encryption = document.getElementById('wifi-encryption').value;
            
            if (!ssid) {
                showToast('Please enter WiFi network name (SSID)', 'warning');
                return;
            }
            // Send as object for backend processing
            content = JSON.stringify({ ssid, password, encryption });
            break;
            
        case 'email':
            const emailContent = document.getElementById('qr-content').value.trim();
            if (!emailContent.includes('@')) {
                showToast('Please enter a valid email address', 'warning');
                return;
            }
            content = `mailto:${emailContent}`;
            break;
            
        case 'sms':
            const smsContent = document.getElementById('qr-content').value.trim();
            if (!smsContent) {
                showToast('Please enter SMS content', 'warning');
                return;
            }
            content = `sms:${smsContent}`;
            break;
            
        default:
            content = document.getElementById('qr-content').value.trim();
            
            if (!content) {
                showToast('Please enter content for the QR code', 'warning');
                return;
            }
            
            // Add protocol for URLs if missing
            if (qrType === 'url' && !content.startsWith('http')) {
                content = 'https://' + content;
            }
    }
    
    // Add loading animation to button
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    generateBtn.disabled = true;
    
    // Show loading modal
    const modal = document.getElementById('loading-modal');
    modal.classList.remove('hidden');
    
    // Get design configuration
    const config = {
        type: qrType,
        fill_color: document.getElementById('qr-color').value,
        back_color: document.getElementById('bg-color').value,
        size: document.getElementById('qr-size').value,
        style: document.getElementById('pattern-style').value,
        border: document.getElementById('border-size').value,
        error_correction: document.getElementById('error-correction').value,
        logo: window.currentLogo || null, // Send Base64 logo to backend
        logo_size: document.getElementById('logo-size').value / 100
    };
    
    try {
        // CALL PYTHON BACKEND
        const response = await fetch(`${API_BASE_URL}/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                content: content,
                config: config
            })
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Backend generation failed');
        }
        
        // Success: Get the Base64 image
        const qrUrl = data.qr_code; // data:image/png;base64,....
        
        // Reset button
        generateBtn.innerHTML = originalHTML;
        generateBtn.disabled = false;
        
        // Hide modal
        modal.classList.add('hidden');
        
        // Show success animation
        const previewContainer = document.getElementById('preview-container');
        if(previewContainer) previewContainer.classList.add('has-qr');
        
        // Update counter with animation
        const counter = document.getElementById('total-generated');
        let count = parseInt(counter.textContent) || 0;
        counter.textContent = count + 1;
        counter.classList.add('counter-animated');
        setTimeout(() => counter.classList.remove('counter-animated'), 1000);
        
        // Display QR code
        displayQRCode(qrUrl, config);
        
        // Save to history (Frontend LocalStorage for persistence)
        saveToHistory(content, qrUrl, config);
        
        // Update analytics
        updateAnalytics();
        
        // Show success message
        showToast('QR code generated successfully!', 'success');
        
    } catch (error) {
        console.error('Error generating QR code:', error);
        showToast('Error: ' + error.message, 'error');
        
        // Reset button on error
        generateBtn.innerHTML = originalHTML;
        generateBtn.disabled = false;
        modal.classList.add('hidden');
    }
}

// Display QR code with enhanced effects
function displayQRCode(qrUrl, config) {
    const qrPreview = document.getElementById('qr-preview');
    
    // Clear previous content
    qrPreview.innerHTML = '';
    
    // Create image element
    const img = document.createElement('img');
    img.src = qrUrl;
    img.alt = 'Generated QR Code';
    img.className = 'qr-preview';
    // Style applied via CSS class, but we can enforce max-width
    img.style.maxWidth = '100%';
    img.style.borderRadius = '8px';
    
    // Append to preview
    qrPreview.appendChild(img);
    
    // Remove placeholder class
    qrPreview.classList.remove('qr-placeholder');
    
    // Show download controls
    const previewControls = document.getElementById('preview-controls');
    previewControls.classList.remove('hidden');
    
    // Store QR data for download
    window.currentQRData = {
        url: qrUrl,
        config: config,
        timestamp: new Date().toISOString()
    };
}

// Save QR code to history
function saveToHistory(content, qrUrl, config) {
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    
    // NOTE: Base64 strings are large. We limit history to 10 items to prevent LocalStorage full error.
    const historyItem = {
        id: Date.now(),
        content: typeof content === 'string' && content.startsWith('{') ? 'WiFi/Config Data' : (content.length > 50 ? content.substring(0, 47) + '...' : content),
        preview: qrUrl, // This is the Base64 string
        type: config.type,
        timestamp: new Date().toISOString(),
        config: {
            fill_color: config.fill_color,
            back_color: config.back_color,
            style: config.style
        }
    };
    
    history.unshift(historyItem);
    
    // Keep only last 10 items to save space (since we are storing images)
    if (history.length > 10) {
        history.pop();
    }
    
    try {
        localStorage.setItem('qrHistory', JSON.stringify(history));
    } catch (e) {
        console.warn("LocalStorage full, clearing old history");
        localStorage.removeItem('qrHistory');
    }
    
    // Update history display
    loadHistory();
    
    // Update local storage stats
    updateLocalStats();
}

// Update local statistics
function updateLocalStats() {
    const stats = JSON.parse(localStorage.getItem('qrStats') || '{"total": 0, "today": 0, "lastUpdated": ""}');
    const today = new Date().toDateString();
    
    if (stats.lastUpdated !== today) {
        stats.today = 0;
        stats.lastUpdated = today;
    }
    
    stats.total += 1;
    stats.today += 1;
    
    localStorage.setItem('qrStats', JSON.stringify(stats));
    
    // Update display
    const totalEl = document.getElementById('total-generated');
    if(totalEl) totalEl.textContent = stats.total;
}

// Load history from localStorage with search
function loadHistory() {
    const historyContainer = document.getElementById('history-container');
    if(!historyContainer) return;

    const searchQuery = document.getElementById('history-search')?.value.toLowerCase() || '';
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    
    const filteredHistory = history.filter(item => 
        (item.content && item.content.toLowerCase().includes(searchQuery)) ||
        (item.type && item.type.toLowerCase().includes(searchQuery))
    );
    
    if (filteredHistory.length === 0) {
        historyContainer.innerHTML = `
            <div class="text-center" style="grid-column: 1/-1; padding: 3rem; opacity: 0.7;">
                <i class="fas fa-history" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>No History Found</p>
            </div>
        `;
        return;
    }
    
    historyContainer.innerHTML = filteredHistory.map(item => `
        <div class="history-item" onclick="loadHistoryItem('${item.id}')">
            <img src="${item.preview}" alt="QR Preview" class="history-qr">
            <div style="flex: 1; overflow: hidden;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <h4 style="margin: 0;">${item.type.toUpperCase()}</h4>
                    <span style="font-size: 0.7rem; padding: 2px 8px; background: rgba(0,0,0,0.1); border-radius: 4px;">${item.type}</span>
                </div>
                <p style="font-size: 0.9rem; margin-bottom: 0.5rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.content}</p>
                <small style="opacity: 0.7;">${new Date(item.timestamp).toLocaleTimeString()}</small>
            </div>
        </div>
    `).join('');
}

// Load a history item
function loadHistoryItem(id) {
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    const item = history.find(h => h.id === parseInt(id));
    
    if (item) {
        document.getElementById('qr-type').value = item.type;
        // Check if content is JSON (WiFi)
        if (item.content.startsWith('{')) {
             // Logic to repopulate wifi fields could go here
        } else {
             const qrContent = document.getElementById('qr-content');
             if(qrContent) qrContent.value = item.content;
        }
        
        if (item.config) {
            document.getElementById('qr-color').value = item.config.fill_color || '#000000';
            document.getElementById('bg-color').value = item.config.back_color || '#ffffff';
            document.getElementById('pattern-style').value = item.config.style || 'square';
        }
        
        handleQRTypeChange();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('History item loaded!', 'success');
    }
}

// Update analytics display
function updateAnalytics() {
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    const stats = JSON.parse(localStorage.getItem('qrStats') || '{"total": 0, "today": 0}');
    
    const analyticsGrid = document.getElementById('analytics-grid');
    if(!analyticsGrid) return;

    analyticsGrid.innerHTML = `
        <div class="analytics-item">
            <div class="stat-number">${stats.total}</div>
            <div class="stat-label">Total Generated</div>
        </div>
        <div class="analytics-item">
            <div class="stat-number">${stats.today}</div>
            <div class="stat-label">Today</div>
        </div>
        <div class="analytics-item">
            <div class="stat-number">${history.filter(item => item.type === 'url').length}</div>
            <div class="stat-label">URLs</div>
        </div>
        <div class="analytics-item">
            <div class="stat-number">${history.filter(item => item.type === 'wifi').length}</div>
            <div class="stat-label">WiFi</div>
        </div>
    `;
}

// Handle QR type change
function handleQRTypeChange() {
    const type = document.getElementById('qr-type').value;
    const wifiSettings = document.getElementById('wifi-settings');
    const contentArea = document.getElementById('content-area');
    const qrContent = document.getElementById('qr-content');
    
    // Hide all
    if(wifiSettings) wifiSettings.classList.add('hidden');
    if(contentArea) contentArea.classList.remove('hidden');
    
    if (type === 'wifi') {
        if(wifiSettings) wifiSettings.classList.remove('hidden');
        if(contentArea) contentArea.classList.add('hidden');
    } else {
        // Update placeholder
        let placeholder = 'Enter content...';
        switch(type) {
            case 'url': placeholder = 'https://www.example.com'; break;
            case 'text': placeholder = 'Enter any text content...'; break;
            case 'email': placeholder = 'email@example.com'; break;
            case 'sms': placeholder = '+1234567890:Your message'; break;
        }
        if(qrContent) qrContent.placeholder = placeholder;
    }
}

// Load templates
function loadTemplates() {
    // We can fetch from API or use static list. Using static for speed.
    const templates = [
        { name: 'Modern Blue', fill_color: '#6366f1', back_color: '#ffffff', style: 'rounded', eye_style: 'rounded' },
        { name: 'Emerald Green', fill_color: '#10b981', back_color: '#f0fdf4', style: 'circle', eye_style: 'circle' },
        { name: 'Sunset Orange', fill_color: '#f59e0b', back_color: '#fffbeb', style: 'gapped', eye_style: 'diamond' },
        { name: 'Dark Mode', fill_color: '#ffffff', back_color: '#0f172a', style: 'square', eye_style: 'square' }
    ];
    
    const templatesGrid = document.getElementById('templates-grid');
    if(templatesGrid) {
        templatesGrid.innerHTML = templates.map(template => `
            <div class="template" onclick="applyTemplate(${JSON.stringify(template).replace(/"/g, '&quot;')})">
                <div class="template-preview" style="
                    width: 100%;
                    height: 100px;
                    background: linear-gradient(135deg, ${template.fill_color} 50%, ${template.back_color} 50%);
                    border-radius: 8px;
                    margin-bottom: 10px;
                "></div>
                <h4>${template.name}</h4>
                <small style="opacity: 0.7">${template.style}</small>
            </div>
        `).join('');
    }
}

// Apply template
function applyTemplate(template) {
    const qrColor = document.getElementById('qr-color');
    const bgColor = document.getElementById('bg-color');
    const style = document.getElementById('pattern-style');
    
    if(qrColor) qrColor.value = template.fill_color;
    if(bgColor) bgColor.value = template.back_color;
    if(style) style.value = template.style;
    
    showToast(`${template.name} template applied!`, 'success');
}

// Download QR code using Python Backend
async function downloadQRCode(format) {
    if (!window.currentQRData || !window.currentQRData.url) {
        showToast('Please generate a QR code first!', 'warning');
        return;
    }
    
    const button = document.querySelector(`.download-btn[data-format="${format}"]`);
    const originalHTML = button ? button.innerHTML : '';
    
    if(button) {
        button.classList.add('pulsing');
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/download/${format}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ qr_data: window.currentQRData.url }) // url contains the base64 string
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `qrcode_${Date.now()}.${format}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showToast(`QR code downloaded as ${format.toUpperCase()}!`, 'success');
        } else {
            throw new Error('Download failed');
        }
    } catch (error) {
        console.error('Download error:', error);
        showToast('Could not download file. Please try again.', 'error');
    } finally {
        if(button) {
            button.innerHTML = originalHTML;
            button.classList.remove('pulsing');
        }
    }
}

// Show toast notification
function showToast(message, type = 'info') {
    // Create container if not exists
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : type === 'error' ? 'times-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize everything
document.addEventListener('DOMContentLoaded', function() {
    // Initialize core features
    initParticles();
    
    // Load initial data
    loadTemplates();
    loadHistory();
    
    // Initialize stats
    const stats = JSON.parse(localStorage.getItem('qrStats') || '{"total": 0, "today": 0}');
    const totalEl = document.getElementById('total-generated');
    if(totalEl) totalEl.textContent = stats.total;
    
    updateAnalytics();
    
    // Set initial animations
    handleNavbarScroll();
    animateOnScroll();
    
    // Add event listeners
    const generateBtn = document.getElementById('generate-btn');
    if(generateBtn) generateBtn.addEventListener('click', enhancedGenerateQRCode);
    
    const qrType = document.getElementById('qr-type');
    if(qrType) qrType.addEventListener('change', handleQRTypeChange);
    
    // Download buttons
    document.querySelectorAll('.download-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const format = this.dataset.format;
            downloadQRCode(format);
        });
    });
    
    // Scroll events
    window.addEventListener('scroll', () => {
        handleNavbarScroll();
        animateOnScroll();
    });
    
    // Logo Upload Logic
    const logoUpload = document.getElementById('logo-upload');
    const logoFile = document.getElementById('logo-file');
    const removeLogo = document.getElementById('remove-logo');
    
    if (logoUpload && logoFile) {
        logoUpload.addEventListener('click', () => logoFile.click());
        
        logoFile.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                const logoPreview = document.getElementById('logo-preview');
                if(logoPreview) {
                    logoPreview.innerHTML = `<img src="${e.target.result}" style="max-width: 100px; max-height: 100px; border-radius: 8px;">`;
                    logoPreview.classList.remove('hidden');
                }
                if(removeLogo) removeLogo.classList.remove('hidden');
                
                window.currentLogo = e.target.result; // Store Base64
                showToast('Logo uploaded!', 'success');
            };
            reader.readAsDataURL(file);
        });
        
        if(removeLogo) {
            removeLogo.addEventListener('click', function() {
                logoFile.value = '';
                const logoPreview = document.getElementById('logo-preview');
                if(logoPreview) {
                    logoPreview.classList.add('hidden');
                    logoPreview.innerHTML = '';
                }
                this.classList.add('hidden');
                window.currentLogo = null;
                showToast('Logo removed', 'info');
            });
        }
    }
    
    // Sliders
    document.querySelectorAll('.slider').forEach(slider => {
        const valueSpan = slider.nextElementSibling;
        if (valueSpan && valueSpan.classList.contains('slider-value')) {
            slider.addEventListener('input', () => {
                if(slider.id === 'logo-size') valueSpan.textContent = slider.value + '%';
                else if(slider.id === 'qr-size') valueSpan.textContent = slider.value + 'px';
                else valueSpan.textContent = slider.value;
            });
        }
    });
});

// Make functions available globally
window.enhancedGenerateQRCode = enhancedGenerateQRCode;
window.applyTemplate = applyTemplate;
window.downloadQRCode = downloadQRCode;
window.loadHistoryItem = loadHistoryItem;
window.showExportOptions = showExportOptions;
window.closeExportModal = closeExportModal;