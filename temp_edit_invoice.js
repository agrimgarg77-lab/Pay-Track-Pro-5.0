// Improved editInvoice function
function editInvoice(invoiceId) {
    try {
        console.log('editInvoice called with ID:', invoiceId);
        
        // Convert invoiceId to number if it's a string
        invoiceId = typeof invoiceId === 'string' ? parseInt(invoiceId) : invoiceId;
        
        // Get invoices from localStorage
        const invoices = JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'invoices') || '[]');
        
        if (!Array.isArray(invoices)) {
            throw new Error('Invalid invoices data format');
        }
        
        // Find the invoice to edit
        const invoice = invoices.find(inv => {
            // Handle both string and number invoiceId
            const invId = typeof inv.invoiceId === 'string' ? parseInt(inv.invoiceId) : inv.invoiceId;
            return invId === invoiceId;
        });
        
        if (!invoice) {
            console.error('Invoice not found with ID:', invoiceId);
            alert('Invoice not found. Please try again.');
            return;
        }
        
        console.log('Found invoice to edit:', invoice);
        
        // Switch to billing section
        showSection('billing');
        
        // Populate customer details
        const customerNameEl = document.getElementById('customerName');
        const customerPhoneEl = document.getElementById('customerPhone');
        const customerAddressEl = document.getElementById('customerAddress');
        const paymentMethodEl = document.getElementById('paymentMethod');
        
        if (customerNameEl) customerNameEl.value = invoice.customerName || '';
        if (customerPhoneEl) customerPhoneEl.value = invoice.customerPhone || '';
        if (customerAddressEl) customerAddressEl.value = invoice.customerAddress || '';
        
        // Set payment method if available
        if (paymentMethodEl) {
            paymentMethodEl.value = invoice.paymentMethod || 'cash';
        }
        
        // Set invoice date if available
        const invoiceDateEl = document.getElementById('invoiceDate');
        if (invoiceDateEl) {
            invoiceDateEl.value = invoice.date || new Date().toISOString().split('T')[0];
        }
        
        // Clear current bill items and populate with invoice items
        window.currentBillItems = [];
        if (invoice.items && Array.isArray(invoice.items)) {
            invoice.items.forEach(item => {
                if (item && typeof item === 'object') {
                    window.currentBillItems.push({...item});
                }
            });
        }
        
        // Store the invoice being edited
        window.currentEditingInvoice = invoice;
        
        // Update the bill table
        if (typeof updateBillTable === 'function') {
            updateBillTable();
        }
        
        // Update item select dropdown
        if (typeof updateItemSelect === 'function') {
            updateItemSelect();
        }
        
        // Update section title to indicate edit mode
        const billingHeader = document.querySelector('#billing h2');
        if (billingHeader) {
            billingHeader.innerHTML = `<i class="fas fa-edit"></i> Edit Invoice #${invoice.invoiceId}`;
        }
        
        // Update the action buttons
        const billActions = document.querySelector('.bill-actions');
        if (billActions) {
            billActions.innerHTML = `
                <button onclick="saveEditedInvoice()" class="primary">
                    <i class="fas fa-save"></i> Save Changes
                </button>
                <button onclick="cancelEdit()" class="warning">
                    <i class="fas fa-times"></i> Cancel
                </button>
            `;
        }
        
        // Set edit mode
        const billingSection = document.getElementById('billing');
        if (billingSection) {
            billingSection.dataset.editMode = 'true';
            billingSection.dataset.editingInvoiceId = invoice.invoiceId;
            billingSection.dataset.originalStatus = invoice.status || 'pending';
        }
        
        // Scroll to top
        window.scrollTo(0, 0);
        
    } catch (error) {
        console.error('Error in editInvoice:', error);
        alert('Error editing invoice: ' + (error.message || 'Unknown error'));
    }
}
