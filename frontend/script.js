// Initialize particles
function initParticles() {
    const particlesContainer = document.getElementById('particles');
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

// Enhanced generate function with new features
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
            
            content = `WIFI:S:${ssid};T:${encryption};P:${password};;`;
            break;
            
        case 'vcard':
            const name = document.getElementById('vcard-name').value.trim();
            const phone = document.getElementById('vcard-phone').value.trim();
            const email = document.getElementById('vcard-email').value.trim();
            
            if (!name) {
                showToast('Please enter contact name', 'warning');
                return;
            }
            
            content = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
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
            
        case 'whatsapp':
            const whatsappContent = document.getElementById('qr-content').value.trim();
            content = `https://wa.me/${whatsappContent.replace(/\D/g, '')}`;
            break;
            
        case 'telegram':
            const telegramContent = document.getElementById('qr-content').value.trim();
            content = `https://t.me/${telegramContent.replace('@', '')}`;
            break;
            
        case 'bitcoin':
            const bitcoinAddress = document.getElementById('qr-content').value.trim();
            content = `bitcoin:${bitcoinAddress}`;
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
        content: content,
        fill_color: document.getElementById('qr-color').value,
        back_color: document.getElementById('transparent-bg').checked ? 'transparent' : document.getElementById('bg-color').value,
        size: document.getElementById('qr-size').value,
        style: document.getElementById('pattern-style').value,
        eye_style: document.getElementById('eye-style').value,
        border: document.getElementById('border-size').value,
        error_correction: document.getElementById('error-correction').value,
        gradient_effect: document.getElementById('gradient-effect').checked,
        glow_effect: document.getElementById('glow-effect').value,
        shadow_effect: document.getElementById('shadow-effect').value,
        frame_style: document.getElementById('frame-style').value,
        frame_text: document.getElementById('frame-text').value,
        frame_color: document.getElementById('frame-color').value,
        version: document.getElementById('qr-version').value
    };
    
    try {
        // Simulate API call with timeout
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        // Generate QR code URL using a public API
        const qrData = encodeURIComponent(content);
        const qrColor = config.fill_color.replace('#', '');
        const bgColor = config.back_color === 'transparent' ? 'transparent' : config.back_color.replace('#', '');
        
        // Build QR code URL with enhanced parameters
        let qrUrl = `https://api.qrserver.com/v1/create-qr-code/?`;
        qrUrl += `size=${config.size}x${config.size}`;
        qrUrl += `&data=${qrData}`;
        qrUrl += `&color=${qrColor}`;
        qrUrl += `&bgcolor=${bgColor}`;
        qrUrl += `&format=png`;
        qrUrl += `&margin=${config.border}`;
        qrUrl += `&ecc=${config.error_correction}`;
        qrUrl += `&qzone=1`;
        
        // Add logo if uploaded
        if (window.currentLogo) {
            // For demo purposes, we'll simulate logo integration
            // In production, you would need a backend service for this
            showToast('Logo feature requires backend integration', 'info');
        }
        
        // Reset button
        generateBtn.innerHTML = originalHTML;
        generateBtn.disabled = false;
        
        // Hide modal
        modal.classList.add('hidden');
        
        // Show success animation
        const previewContainer = document.getElementById('preview-container');
        previewContainer.classList.add('has-qr');
        
        // Update counter with animation
        const counter = document.getElementById('total-generated');
        let count = parseInt(counter.textContent);
        counter.textContent = count + 1;
        counter.classList.add('counter-animated');
        setTimeout(() => counter.classList.remove('counter-animated'), 1000);
        
        // Display QR code
        displayQRCode(qrUrl, config);
        
        // Save to history
        saveToHistory(content, qrUrl, config);
        
        // Update analytics
        updateAnalytics();
        
        // Show success message
        showToast('QR code generated successfully!', 'success');
        
    } catch (error) {
        console.error('Error generating QR code:', error);
        showToast('Error generating QR code. Please try again.', 'error');
        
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
    img.style.width = '280px';
    img.style.height = '280px';
    
    // Apply effects
    if (config.glow_effect > 0) {
        img.style.boxShadow = `0 0 ${config.glow_effect}px ${config.fill_color}40`;
    }
    
    if (config.shadow_effect > 0) {
        img.style.filter = `drop-shadow(0 ${config.shadow_effect}px ${config.shadow_effect}px rgba(0,0,0,0.3))`;
    }
    
    // Add frame if selected
    if (config.frame_style !== 'none') {
        const frame = document.createElement('div');
        frame.className = `qr-frame frame-${config.frame_style}`;
        frame.style.borderColor = config.frame_color;
        
        if (config.frame_text) {
            const frameText = document.createElement('div');
            frameText.className = 'frame-text';
            frameText.textContent = config.frame_text;
            frameText.style.color = config.frame_color;
            frame.appendChild(frameText);
        }
        
        frame.appendChild(img);
        qrPreview.appendChild(frame);
    } else {
        qrPreview.appendChild(img);
    }
    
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
    
    const historyItem = {
        id: Date.now(),
        content: content.length > 50 ? content.substring(0, 47) + '...' : content,
        preview: qrUrl,
        type: config.type,
        timestamp: new Date().toISOString(),
        config: {
            fill_color: config.fill_color,
            back_color: config.back_color,
            style: config.style
        }
    };
    
    history.unshift(historyItem);
    
    // Keep only last 50 items
    if (history.length > 50) {
        history.pop();
    }
    
    localStorage.setItem('qrHistory', JSON.stringify(history));
    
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
    document.getElementById('total-generated').textContent = stats.total;
}

// Load history from localStorage with search
function loadHistory() {
    const historyContainer = document.getElementById('history-container');
    const searchQuery = document.getElementById('history-search')?.value.toLowerCase() || '';
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    
    const filteredHistory = history.filter(item => 
        item.content.toLowerCase().includes(searchQuery) ||
        item.type.toLowerCase().includes(searchQuery)
    );
    
    if (filteredHistory.length === 0) {
        historyContainer.innerHTML = `
            <div class="text-center" style="grid-column: 1/-1; padding: 3rem; background: var(--glass); border-radius: var(--radius);">
                <i class="fas fa-history" style="font-size: 3rem; color: var(--primary-light); margin-bottom: 1rem;"></i>
                <h3 style="margin-bottom: 0.5rem; color: white;">No History Found</h3>
                <p style="color: #94a3b8;">${searchQuery ? 'No results for your search' : 'Generate your first QR code to see it here!'}</p>
            </div>
        `;
        return;
    }
    
    historyContainer.innerHTML = filteredHistory.map(item => `
        <div class="history-item" onclick="loadHistoryItem('${item.id}')">
            <img src="${item.preview}" alt="QR Preview" class="history-qr">
            <div style="flex: 1; overflow: hidden;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <h4 style="color: white; margin: 0;">${item.type.toUpperCase()} QR</h4>
                    <span class="badge" style="font-size: 0.7rem; padding: 2px 8px;">${item.type}</span>
                </div>
                <p style="color: #cbd5e1; font-size: 0.9rem; margin-bottom: 0.5rem; overflow: hidden; text-overflow: ellipsis;">${item.content}</p>
                <small style="color: #94a3b8;">${new Date(item.timestamp).toLocaleDateString()} • ${new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
            </div>
            <i class="fas fa-chevron-right" style="color: var(--primary-light);"></i>
        </div>
    `).join('');
}

// Load a history item
function loadHistoryItem(id) {
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    const item = history.find(h => h.id === parseInt(id));
    
    if (item) {
        // Set form values
        document.getElementById('qr-type').value = item.type;
        document.getElementById('qr-content').value = item.content;
        
        if (item.config) {
            document.getElementById('qr-color').value = item.config.fill_color || '#6366f1';
            document.getElementById('bg-color').value = item.config.back_color || '#0f172a';
            document.getElementById('pattern-style').value = item.config.style || 'square';
        }
        
        // Trigger QR type change
        handleQRTypeChange();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Show toast notification
        showToast('History item loaded!', 'success');
    }
}

// Update analytics display with Chart.js
function updateAnalytics() {
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    const stats = JSON.parse(localStorage.getItem('qrStats') || '{"total": 0, "today": 0}');
    
    // Update analytics grid
    const analyticsGrid = document.getElementById('analytics-grid');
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
    
    // Update chart if it exists
    updateAnalyticsChart(history);
}

// Update analytics chart
function updateAnalyticsChart(history) {
    const ctx = document.getElementById('analytics-chart');
    if (!ctx) return;
    
    // Group by type
    const typeCounts = {};
    history.forEach(item => {
        typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
    });
    
    const chart = new Chart(ctx.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(typeCounts),
            datasets: [{
                data: Object.values(typeCounts),
                backgroundColor: [
                    '#6366f1',
                    '#10b981',
                    '#f59e0b',
                    '#ec4899',
                    '#06b6d4',
                    '#8b5cf6'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#cbd5e1',
                        padding: 20
                    }
                }
            }
        }
    });
}

// Handle QR type change
function handleQRTypeChange() {
    const type = document.getElementById('qr-type').value;
    const wifiSettings = document.getElementById('wifi-settings');
    const vcardSettings = document.getElementById('vcard-settings');
    const contentArea = document.getElementById('content-area');
    const qrContent = document.getElementById('qr-content');
    const contentHint = document.getElementById('content-hint');
    
    // Hide all settings
    wifiSettings.classList.add('hidden');
    vcardSettings.classList.add('hidden');
    
    // Show relevant settings
    if (type === 'wifi') {
        wifiSettings.classList.remove('hidden');
        contentArea.classList.add('hidden');
    } else if (type === 'vcard') {
        vcardSettings.classList.remove('hidden');
        contentArea.classList.add('hidden');
    } else {
        contentArea.classList.remove('hidden');
        
        // Update placeholder and hint based on type
        let placeholder = '';
        let hint = '';
        
        switch(type) {
            case 'url':
                placeholder = 'https://www.example.com';
                hint = 'Enter the website URL';
                break;
            case 'text':
                placeholder = 'Enter any text content...';
                hint = 'Plain text will be encoded in the QR code';
                break;
            case 'email':
                placeholder = 'email@example.com';
                hint = 'Enter email address';
                break;
            case 'sms':
                placeholder = '+1234567890:Your message here';
                hint = 'Format: PhoneNumber:Message';
                break;
            case 'whatsapp':
                placeholder = '+1234567890';
                hint = 'Enter phone number with country code';
                break;
            case 'telegram':
                placeholder = '@username';
                hint = 'Enter Telegram username';
                break;
            case 'bitcoin':
                placeholder = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
                hint = 'Enter Bitcoin address';
                break;
            case 'event':
                placeholder = 'Event details...';
                hint = 'Enter event information';
                break;
        }
        
        qrContent.placeholder = placeholder;
        if (contentHint) contentHint.textContent = hint;
    }
}

// Load templates
function loadTemplates() {
    const templates = [
        {
            name: 'Modern Blue',
            fill_color: '#6366f1',
            back_color: '#0f172a',
            style: 'rounded',
            eye_style: 'rounded'
        },
        {
            name: 'Emerald Green',
            fill_color: '#10b981',
            back_color: '#064e3b',
            style: 'circle',
            eye_style: 'circle'
        },
        {
            name: 'Sunset Orange',
            fill_color: '#f59e0b',
            back_color: '#451a03',
            style: 'gapped',
            eye_style: 'diamond'
        },
        {
            name: 'Neon Pink',
            fill_color: '#ec4899',
            back_color: '#831843',
            style: 'square',
            eye_style: 'square'
        }
    ];
    
    const templatesGrid = document.getElementById('templates-grid');
    templatesGrid.innerHTML = templates.map(template => `
        <div class="template card-hover-glow" onclick="applyTemplate(${JSON.stringify(template).replace(/"/g, '&quot;')})">
            <div class="template-preview" style="
                width: 100%;
                height: 100px;
                background: linear-gradient(135deg, ${template.fill_color} 50%, ${template.back_color} 50%);
                border-radius: 8px;
                margin-bottom: 10px;
                position: relative;
            ">
                <span class="qr-type-indicator">Template</span>
            </div>
            <h4 style="margin-bottom: 0.5rem; color: white;">${template.name}</h4>
            <div style="display: flex; gap: 0.5rem;">
                <small style="color: #94a3b8; background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: 4px;">${template.style}</small>
                <small style="color: #94a3b8; background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: 4px;">${template.eye_style}</small>
            </div>
        </div>
    `).join('');
}

// Apply template
function applyTemplate(template) {
    document.getElementById('qr-color').value = template.fill_color;
    document.getElementById('bg-color').value = template.back_color;
    document.getElementById('pattern-style').value = template.style;
    document.getElementById('eye-style').value = template.eye_style;
    
    // Update config
    const event = new Event('input');
    document.getElementById('qr-color').dispatchEvent(event);
    document.getElementById('bg-color').dispatchEvent(event);
    
    // Show toast notification
    showToast(`${template.name} template applied!`, 'success');
}

// Download QR code
function downloadQRCode(format) {
    if (!window.currentQRData || !window.currentQRData.url) {
        showToast('Please generate a QR code first!', 'warning');
        return;
    }
    
    const button = document.querySelector(`.download-btn[data-format="${format}"]`);
    const originalHTML = button.innerHTML;
    
    // Add pulsing animation
    button.classList.add('pulsing');
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    
    // Create download link
    const link = document.createElement('a');
    link.href = window.currentQRData.url;
    link.download = `qrcode_${Date.now()}.${format}`;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Restore button
    setTimeout(() => {
        button.innerHTML = originalHTML;
        button.classList.remove('pulsing');
        showToast(`QR code downloaded as ${format.toUpperCase()}!`, 'success');
    }, 1000);
}

// Copy QR code to clipboard
async function copyQRCode() {
    if (!window.currentQRData || !window.currentQRData.url) {
        showToast('Please generate a QR code first!', 'warning');
        return;
    }
    
    try {
        // Fetch the image
        const response = await fetch(window.currentQRData.url);
        const blob = await response.blob();
        
        // Copy to clipboard
        await navigator.clipboard.write([
            new ClipboardItem({
                [blob.type]: blob
            })
        ]);
        
        showToast('QR code copied to clipboard!', 'success');
    } catch (err) {
        console.error('Failed to copy:', err);
        showToast('Failed to copy QR code', 'error');
    }
}

// Share QR code
async function shareQRCode() {
    if (!window.currentQRData || !window.currentQRData.url) {
        showToast('Please generate a QR code first!', 'warning');
        return;
    }
    
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'QR Code',
                text: 'Check out this QR code I generated!',
                url: window.currentQRData.url
            });
            showToast('QR code shared successfully!', 'success');
        } catch (err) {
            console.log('Share cancelled:', err);
        }
    } else {
        // Fallback: copy URL to clipboard
        try {
            await navigator.clipboard.writeText(window.currentQRData.url);
            showToast('QR code URL copied to clipboard!', 'success');
        } catch (err) {
            showToast('Sharing not supported on this device', 'warning');
        }
    }
}

// Show toast notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    
    // Remove existing toasts
    const existingToasts = container.querySelectorAll('.toast');
    if (existingToasts.length > 3) {
        existingToasts[0].remove();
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
        toast.style.animation = 'toastOut 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Batch QR code generator
async function generateBatch() {
    const batchData = document.getElementById('batch-data').value.trim();
    if (!batchData) {
        showToast('Please enter URLs for batch generation', 'warning');
        return;
    }
    
    const urls = batchData.split('\n').filter(url => url.trim());
    if (urls.length === 0) {
        showToast('No valid URLs found', 'warning');
        return;
    }
    
    if (urls.length > 50) {
        showToast('Maximum 50 URLs allowed for batch generation', 'warning');
        return;
    }
    
    // Show batch modal
    const modal = document.getElementById('batch-modal');
    const progressBar = document.getElementById('batch-progress');
    const batchStatus = document.getElementById('batch-status');
    modal.classList.remove('hidden');
    
    // Store batch results
    window.batchResults = [];
    
    // Generate QR codes one by one
    for (let i = 0; i < urls.length; i++) {
        const url = urls[i].trim();
        const progress = ((i + 1) / urls.length) * 100;
        
        // Update progress
        progressBar.style.width = `${progress}%`;
        batchStatus.textContent = `Processing ${i + 1} of ${urls.length}: ${url.substring(0, 30)}...`;
        
        // Generate QR code URL
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(url)}&format=png`;
        
        // Add to results
        window.batchResults.push({
            url: url,
            qrUrl: qrUrl,
            filename: `${document.getElementById('batch-prefix').value || 'qr_'}${i + 1}.png`
        });
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    // Hide modal
    modal.classList.add('hidden');
    
    // Show batch preview
    showBatchPreview();
    
    showToast(`Generated ${urls.length} QR codes!`, 'success');
}

// Show batch preview
function showBatchPreview() {
    const batchPreview = document.getElementById('batch-preview');
    if (!window.batchResults || window.batchResults.length === 0) return;
    
    batchPreview.innerHTML = window.batchResults.slice(0, 12).map((item, index) => `
        <div class="batch-item">
            <img src="${item.qrUrl}" alt="QR ${index + 1}">
            <small style="color: #94a3b8; margin-top: 0.5rem; display: block;">${item.filename}</small>
        </div>
    `).join('');
    
    if (window.batchResults.length > 12) {
        batchPreview.innerHTML += `<div class="text-center" style="grid-column: 1/-1; padding: 1rem; color: #94a3b8;">
            ... and ${window.batchResults.length - 12} more
        </div>`;
    }
}

// Download batch as ZIP
async function downloadBatchZip() {
    if (!window.batchResults || window.batchResults.length === 0) {
        showToast('Please generate batch QR codes first', 'warning');
        return;
    }
    
    showToast('Creating ZIP file...', 'info');
    
    try {
        const zip = new JSZip();
        
        // Add each QR code to ZIP
        for (const item of window.batchResults) {
            const response = await fetch(item.qrUrl);
            const blob = await response.blob();
            zip.file(item.filename, blob);
        }
        
        // Generate ZIP
        const content = await zip.generateAsync({type: 'blob'});
        
        // Download ZIP
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = `qr_batch_${Date.now()}.zip`;
        link.click();
        
        showToast('Batch downloaded as ZIP!', 'success');
    } catch (error) {
        console.error('Error creating ZIP:', error);
        showToast('Error creating ZIP file', 'error');
    }
}

// Open batch generator
function openBatchGenerator() {
    document.getElementById('batch-section').scrollIntoView({ behavior: 'smooth' });
}

// Clear history
function clearHistory() {
    if (confirm('Are you sure you want to clear all history? This action cannot be undone.')) {
        localStorage.removeItem('qrHistory');
        localStorage.setItem('qrStats', JSON.stringify({total: 0, today: 0, lastUpdated: ''}));
        loadHistory();
        updateAnalytics();
        document.getElementById('total-generated').textContent = '0';
        showToast('History cleared successfully', 'success');
    }
}

// Export history
function exportHistory() {
    const history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
    if (history.length === 0) {
        showToast('No history to export', 'warning');
        return;
    }
    
    // Convert to CSV
    const csv = [
        ['ID', 'Type', 'Content', 'Timestamp', 'QR URL'].join(','),
        ...history.map(item => [
            item.id,
            item.type,
            `"${item.content.replace(/"/g, '""')}"`,
            item.timestamp,
            item.preview
        ].join(','))
    ].join('\n');
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `qr_history_${Date.now()}.csv`;
    link.click();
    
    showToast('History exported as CSV', 'success');
}

// Export all history
function exportAllHistory() {
    exportHistory();
    closeExportModal();
}

// Export templates
function exportTemplates() {
    // In a real app, this would export user's saved templates
    showToast('Template export feature coming soon!', 'info');
    closeExportModal();
}

// Export settings
function exportSettings() {
    const settings = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        settings: {
            defaultColors: {
                qr: document.getElementById('qr-color').value,
                bg: document.getElementById('bg-color').value
            },
            preferences: {
                defaultSize: document.getElementById('qr-size').value,
                defaultFormat: 'png'
            }
        }
    };
    
    const json = JSON.stringify(settings, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `qr_settings_${Date.now()}.json`;
    link.click();
    
    showToast('Settings exported successfully', 'success');
    closeExportModal();
}

// QR Code Scanner
function initQRScanner() {
    const scannerFile = document.getElementById('scanner-file');
    const scannerPreview = document.getElementById('scanner-preview');
    const scanResult = document.getElementById('scan-result');
    
    scannerFile.addEventListener('change', async function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        // Show loading
        scannerPreview.innerHTML = '<i class="fas fa-spinner fa-spin"></i><p>Scanning QR code...</p>';
        
        // Read image
        const img = new Image();
        img.src = URL.createObjectURL(file);
        
        img.onload = function() {
            // Create canvas
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            
            // Get image data
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            
            try {
                // Decode QR code
                const code = jsQR(imageData.data, imageData.width, imageData.height);
                
                if (code) {
                    scannerPreview.innerHTML = `
                        <i class="fas fa-check-circle" style="color: var(--success);"></i>
                        <p>QR Code Found!</p>
                    `;
                    
                    scanResult.classList.remove('hidden');
                    scanResult.innerHTML = `
                        <h4 style="margin-bottom: 0.5rem; color: white;">Scanned Result:</h4>
                        <p style="color: #cbd5e1; word-break: break-all;">${code.data}</p>
                        <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                            <button class="btn-secondary" onclick="copyToClipboard('${code.data.replace(/'/g, "\\'")}')" style="font-size: 0.8rem;">
                                <i class="fas fa-copy"></i> Copy
                            </button>
                            <button class="btn-secondary" onclick="window.open('${code.data}', '_blank')" style="font-size: 0.8rem;">
                                <i class="fas fa-external-link-alt"></i> Open
                            </button>
                        </div>
                    `;
                    
                    showToast('QR code scanned successfully!', 'success');
                } else {
                    scannerPreview.innerHTML = `
                        <i class="fas fa-times-circle" style="color: var(--danger);"></i>
                        <p>No QR code found</p>
                    `;
                    scanResult.classList.add('hidden');
                    showToast('No QR code found in the image', 'warning');
                }
            } catch (error) {
                console.error('QR scanning error:', error);
                scannerPreview.innerHTML = `
                    <i class="fas fa-exclamation-triangle" style="color: var(--warning);"></i>
                    <p>Scan failed</p>
                `;
                showToast('Failed to scan QR code', 'error');
            }
        };
    });
}

// Copy to clipboard helper
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(err => {
        showToast('Failed to copy', 'error');
    });
}

// Initialize everything
document.addEventListener('DOMContentLoaded', function() {
    // Initialize core features
    initParticles();
    initQRScanner();
    
    // Load initial data
    loadTemplates();
    loadHistory();
    
    // Initialize stats
    const stats = JSON.parse(localStorage.getItem('qrStats') || '{"total": 0, "today": 0}');
    document.getElementById('total-generated').textContent = stats.total;
    
    updateAnalytics();
    
    // Set initial animations
    document.querySelectorAll('.card, .stat-card, .example-card').forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.1)';
        el.style.transitionDelay = `${i * 0.1}s`;
        
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, 100);
    });
    
    // Add event listeners
    document.getElementById('generate-btn').addEventListener('click', enhancedGenerateQRCode);
    document.getElementById('qr-type').addEventListener('change', handleQRTypeChange);
    
    // Initialize form controls
    handleQRTypeChange();
    
    // Download buttons
    document.querySelectorAll('.download-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const format = this.dataset.format;
            downloadQRCode(format);
        });
    });
    
    // History search
    const historySearch = document.getElementById('history-search');
    if (historySearch) {
        historySearch.addEventListener('input', loadHistory);
    }
    
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            this.classList.add('active');
            const tabId = this.dataset.tab;
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
    
    // Accordion
    document.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', function() {
            const content = this.nextElementSibling;
            const icon = this.querySelector('.fa-chevron-down');
            
            if (content.classList.contains('active')) {
                content.classList.remove('active');
                icon.style.transform = 'rotate(0deg)';
            } else {
                content.classList.add('active');
                icon.style.transform = 'rotate(180deg)';
            }
        });
    });
    
    // Color presets
    document.querySelectorAll('.preset').forEach(preset => {
        preset.addEventListener('click', function() {
            if (this.classList.contains('gradient-preset')) {
                const gradient = this.dataset.gradient;
                showToast('Gradient feature requires advanced rendering', 'info');
            }
        });
    });
    
    // Sliders
    document.querySelectorAll('.slider').forEach(slider => {
        const valueSpan = slider.nextElementSibling;
        if (valueSpan && valueSpan.classList.contains('slider-value')) {
            updateSliderValue(slider, valueSpan);
            slider.addEventListener('input', () => updateSliderValue(slider, valueSpan));
        }
    });
    
    // Logo upload
    const logoUpload = document.getElementById('logo-upload');
    const logoFile = document.getElementById('logo-file');
    const logoPreview = document.getElementById('logo-preview');
    const removeLogo = document.getElementById('remove-logo');
    
    if (logoUpload) {
        logoUpload.addEventListener('click', () => logoFile.click());
        
        logoFile.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                logoPreview.innerHTML = `
                    <img src="${e.target.result}" alt="Logo Preview" style="max-width: 100px; max-height: 100px; border-radius: 8px;">
                `;
                logoPreview.classList.remove('hidden');
                removeLogo.classList.remove('hidden');
                
                window.currentLogo = e.target.result;
                showToast('Logo uploaded successfully!', 'success');
            };
            reader.readAsDataURL(file);
        });
        
        removeLogo.addEventListener('click', function() {
            logoFile.value = '';
            logoPreview.classList.add('hidden');
            logoPreview.innerHTML = '';
            this.classList.add('hidden');
            window.currentLogo = null;
            showToast('Logo removed', 'info');
        });
    }
    
    // Scroll events
    window.addEventListener('scroll', () => {
        handleNavbarScroll();
        animateOnScroll();
    });
    
    // Initial calls
    handleNavbarScroll();
    animateOnScroll();
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            enhancedGenerateQRCode();
        }
        
        if (e.key === 'Escape') {
            closeExportModal();
            document.getElementById('loading-modal').classList.add('hidden');
            document.getElementById('batch-modal').classList.add('hidden');
        }
    });
    
    // Ripple effect for buttons
    document.querySelectorAll('.btn-primary, .btn-export, .btn-secondary').forEach(button => {
        button.addEventListener('click', function(e) {
            if (this.disabled) return;
            
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: scale(0);
                animation: ripple-animation 0.6s linear;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
            `;
            
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Helper function for slider values
function updateSliderValue(slider, valueSpan) {
    let value = slider.value;
    
    if (slider.id === 'qr-size') {
        valueSpan.textContent = `${value}px`;
    } else if (slider.id === 'logo-size') {
        valueSpan.textContent = `${value}%`;
    } else if (slider.id === 'glow-effect') {
        valueSpan.textContent = `${value}px`;
    } else if (slider.id === 'shadow-effect') {
        valueSpan.textContent = `${value}px`;
    } else {
        valueSpan.textContent = value;
    }
}

// Make functions available globally
window.enhancedGenerateQRCode = enhancedGenerateQRCode;
window.loadHistoryItem = loadHistoryItem;
window.applyTemplate = applyTemplate;
window.downloadQRCode = downloadQRCode;
window.copyQRCode = copyQRCode;
window.shareQRCode = shareQRCode;
window.showExportOptions = showExportOptions;
window.closeExportModal = closeExportModal;
window.generateBatch = generateBatch;
window.downloadBatchZip = downloadBatchZip;
window.openBatchGenerator = openBatchGenerator;
window.clearHistory = clearHistory;
window.exportHistory = exportHistory;
window.exportAllHistory = exportAllHistory;
window.exportTemplates = exportTemplates;
window.exportSettings = exportSettings;
window.copyToClipboard = copyToClipboard;