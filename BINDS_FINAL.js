// ==========================================
// BINDS Registration System - JavaScript
// LocalStorage Only (No Google Apps Script)
// ==========================================

const BINDS_STORAGE_KEY = 'BINDS_REGISTRATIONS';

// Generate Participant ID in format: BINDS-XXX
function generateParticipantId() {
    const registrations = getAllRegistrations();
    const count = registrations.length + 1;
    const idNumber = String(count).padStart(3, '0');
    return `BINDS-${idNumber}`;
}

// Get current date in format: YYYY-MM-DD
function getCurrentDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Save registration to localStorage
function saveRegistration(data) {
    try {
        const registrations = getAllRegistrations();
        registrations.push(data);
        localStorage.setItem(BINDS_STORAGE_KEY, JSON.stringify(registrations));
        console.log('✅ Registration saved:', data);
        return true;
    } catch (error) {
        console.error('❌ Save error:', error);
        return false;
    }
}

// Get all registrations from localStorage
function getAllRegistrations() {
    try {
        const data = localStorage.getItem(BINDS_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('❌ Retrieve error:', error);
        return [];
    }
}

// Get registration by ID
function getRegistrationById(id) {
    const registrations = getAllRegistrations();
    return registrations.find(reg => reg.id === id);
}

// Delete registration by ID
function deleteRegistrationById(id) {
    try {
        let registrations = getAllRegistrations();
        registrations = registrations.filter(reg => reg.id !== id);
        localStorage.setItem(BINDS_STORAGE_KEY, JSON.stringify(registrations));
        console.log('✅ Registration deleted:', id);
        return true;
    } catch (error) {
        console.error('❌ Delete error:', error);
        return false;
    }
}

// Clear all registrations (for testing)
function clearAllRegistrations() {
    try {
        localStorage.removeItem(BINDS_STORAGE_KEY);
        console.log('✅ All registrations cleared');
        return true;
    } catch (error) {
        console.error('❌ Clear error:', error);
        return false;
    }
}

// Generate QR Code
function generateQR(data) {
    // Clear previous QR
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = '';

    // Create QR code with participant data
    const qrData = JSON.stringify({
        id: data.id,
        name: data.name,
        email: data.email,
        institute: data.institute,
        role: data.role,
        date: data.registrationDate
    });

    new QRCode(qrContainer, {
        text: qrData,
        width: 200,
        height: 200,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });
}

// Display badge on page
function displayBadge(data) {
    // Populate badge info
    document.getElementById('displayId').textContent = data.id;
    document.getElementById('displayName').textContent = data.name;
    document.getElementById('displayEmail').textContent = data.email;
    document.getElementById('displayInstitute').textContent = data.institute;
    document.getElementById('displayRole').textContent = data.role;
    document.getElementById('displayDate').textContent = data.registrationDate;

    // Generate QR code
    generateQR(data);

    // Store current badge data in sessionStorage for refresh handling
    sessionStorage.setItem('CURRENT_BADGE', JSON.stringify(data));

    // Show badge section, hide form
    document.getElementById('formSection').classList.remove('active');
    document.getElementById('badgeDisplay').classList.add('active');

    console.log('✅ Badge displayed:', data.id);
}

// Handle form submission
document.getElementById('registrationForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('participantName').value.trim();
    const email = document.getElementById('email').value.trim();
    const institute = document.getElementById('institute').value.trim();
    const role = document.getElementById('role').value;

    // Validation
    if (!name || !email || !institute || !role) {
        alert('❌ Please fill all required fields');
        return;
    }

    if (!email.includes('@')) {
        alert('❌ Please enter a valid email address');
        return;
    }

    // Generate ID
    const id = generateParticipantId();
    const date = getCurrentDate();

    // Create registration object
    const registration = {
        id: id,
        name: name,
        email: email,
        institute: institute,
        role: role,
        registrationDate: date,
        timestamp: new Date().toISOString()
    };

    // Save to localStorage
    if (saveRegistration(registration)) {
        // Display badge
        displayBadge(registration);
    } else {
        alert('❌ Failed to save registration. Please try again.');
    }
});

// Download badge as PNG image
function downloadBadge() {
    const badge = document.getElementById('badgeDisplay');
    const id = document.getElementById('displayId').textContent;

    // Use html2canvas for high-quality export
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';

    script.onload = function() {
        html2canvas(badge, {
            scale: 2,
            backgroundColor: '#ffffff',
            useCORS: true
        }).then(canvas => {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = `BINDS_Badge_${id}.png`;
            link.click();
            console.log('✅ Badge downloaded:', id);
        }).catch(error => {
            console.error('❌ Download error:', error);
            alert('Failed to download badge. Please try again.');
        });
    };

    document.head.appendChild(script);
}

// Print badge
function printBadge() {
    const badge = document.getElementById('badgeDisplay');
    const printWindow = window.open('', '', 'height=600,width=800');

    printWindow.document.write('<html><head>');
    printWindow.document.write('<title>BINDS Badge</title>');
    printWindow.document.write(`<style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body { 
            font-family: Arial, sans-serif; 
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }
        .badge { 
            width: 500px;
            border: 2px solid #ddd;
            padding: 30px;
            text-align: center;
            background: white;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .title {
            font-size: 16px;
            color: #666;
        }
        .qr-container {
            background: white;
            padding: 15px;
            border-radius: 6px;
            display: inline-block;
            margin-bottom: 15px;
        }
        #qrcode {
            width: 200px;
            height: 200px;
        }
        .badge-info { 
            margin-top: 15px; 
            text-align: left; 
        }
        .badge-line { 
            display: flex; 
            justify-content: space-between; 
            padding: 8px 0;
            border-bottom: 1px solid #eee;
            font-size: 14px;
        }
        .badge-line:last-child {
            border-bottom: none;
        }
        .badge-label { 
            font-weight: bold; 
        }
        @media print { 
            body { 
                margin: 0; 
                padding: 0;
            }
            .badge {
                border: none;
                box-shadow: none;
            }
        }
    </style>`);
    printWindow.document.write('</head><body>');
    printWindow.document.write(badge.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();

    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);

    console.log('✅ Print dialog opened');
}

// Start new registration
function newRegistration() {
    // Clear form
    document.getElementById('registrationForm').reset();

    // Show form, hide badge
    document.getElementById('formSection').classList.add('active');
    document.getElementById('badgeDisplay').classList.remove('active');

    // Clear session storage
    sessionStorage.removeItem('CURRENT_BADGE');

    console.log('✅ New registration started');
}

// View all saved badges
function viewSavedBadges() {
    const registrations = getAllRegistrations();

    if (registrations.length === 0) {
        alert('📭 No saved badges yet.\n\nCreate your first badge to get started!');
        return;
    }

    let list = '📋 SAVED BADGES:\n\n';
    registrations.forEach((reg, index) => {
        list += `${index + 1}. ${reg.id} - ${reg.name} (${reg.registrationDate})\n`;
    });

    list += '\n\nEnter Participant ID to view:';

    // Ask user to select
    const selectedId = prompt(list, registrations[0].id);

    if (selectedId) {
        const registration = getRegistrationById(selectedId);
        if (registration) {
            displayBadge(registration);
            console.log('✅ Badge restored:', selectedId);
        } else {
            alert('❌ Badge not found: ' + selectedId);
        }
    }
}

// Restore badge after page refresh
function restoreBadgeAfterRefresh() {
    try {
        const currentBadge = sessionStorage.getItem('CURRENT_BADGE');
        if (currentBadge) {
            const data = JSON.parse(currentBadge);
            // Verify badge still exists in localStorage
            const registration = getRegistrationById(data.id);
            if (registration) {
                displayBadge(registration);
                console.log('✅ Badge restored after refresh:', data.id);
            } else {
                // Badge was deleted, clear session
                sessionStorage.removeItem('CURRENT_BADGE');
            }
        }
    } catch (error) {
        console.error('❌ Restore error:', error);
    }
}

// Export data to JSON (for backup)
function exportData() {
    const registrations = getAllRegistrations();
    const dataStr = JSON.stringify(registrations, null, 2);
    const link = document.createElement('a');
    link.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(dataStr);
    link.download = `BINDS_Data_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    console.log('✅ Data exported:', registrations.length, 'records');
}

// Import data from JSON
function importData(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        if (Array.isArray(data)) {
            localStorage.setItem(BINDS_STORAGE_KEY, JSON.stringify(data));
            console.log('✅ Data imported:', data.length, 'records');
            return true;
        }
    } catch (error) {
        console.error('❌ Import error:', error);
        return false;
    }
}

// Get statistics
function getStatistics() {
    const registrations = getAllRegistrations();
    const stats = {
        total: registrations.length,
        byRole: {},
        byDate: {},
        byInstitute: {}
    };

    registrations.forEach(reg => {
        // By Role
        stats.byRole[reg.role] = (stats.byRole[reg.role] || 0) + 1;

        // By Date
        stats.byDate[reg.registrationDate] = (stats.byDate[reg.registrationDate] || 0) + 1;

        // By Institute
        stats.byInstitute[reg.institute] = (stats.byInstitute[reg.institute] || 0) + 1;
    });

    return stats;
}

// Console commands for admin
function showHelp() {
    console.log(`
    📋 BINDS Admin Commands:
    
    getAllRegistrations()           - Get all registrations
    getRegistrationById('BINDS-001') - Get specific registration
    deleteRegistrationById('BINDS-001') - Delete registration
    clearAllRegistrations()         - Clear ALL data (⚠️ careful!)
    exportData()                   - Download backup
    importData(jsonString)         - Import from JSON
    getStatistics()                - View statistics
    showHelp()                     - Show this help
    `);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ BINDS System Initialized');
    console.log('💾 Using LocalStorage for data persistence');

    // Restore badge if user refreshed page
    restoreBadgeAfterRefresh();

    // Show help in console
    console.log('Type showHelp() for admin commands');
});

// Warn before leaving if badge is displayed
window.addEventListener('beforeunload', function(e) {
    const badge = document.getElementById('badgeDisplay');
    if (badge.classList.contains('active')) {
        // Don't warn - we use sessionStorage to restore
        return undefined;
    }
});