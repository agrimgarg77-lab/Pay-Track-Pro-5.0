/**
 * Enhanced editInvoice function with better error handling and support for both id and invoiceId
 * @param {string|number} invoiceId - The ID of the invoice to edit (can be either id or invoiceId)
 */
function editInvoice(invoiceId) {
    try {
        // Convert invoiceId to number
        invoiceId = parseInt(invoiceId);
        if (isNaN(invoiceId)) {
            throw new Error('Invalid invoice ID');
        }

        // Get all invoices
        const invoices = JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'invoices') || '[]');
        
        // Try to find the invoice by invoiceId or id, handling both string and number types
        const invoice = invoices.find(inv => 
            (inv.invoiceId == invoiceId) || (inv.id == invoiceId) || 
            (inv.invoiceId && inv.invoiceId.toString() === invoiceId.toString()) ||
            (inv.id && inv.id.toString() === invoiceId.toString())
        );
        
        if (!invoice) {
            console.error('Invoice not found with ID:', invoiceId);
            console.log('Available invoices:', invoices);
            alert('Invoice not found or has been deleted');
            return;
        }

        // Switch to billing section
        showSection('billing');
        
        // Populate customer details
        document.getElementById('customerName').value = invoice.customerName || '';
        document.getElementById('customerPhone').value = invoice.customerPhone || '';
        
        // Set payment method if available
        if (invoice.paymentMethod && document.getElementById('paymentMethod')) {
            document.getElementById('paymentMethod').value = invoice.paymentMethod;
        }
        
        // Clear current bill items and populate with invoice items
        currentBillItems = [];
        if (Array.isArray(invoice.items)) {
            invoice.items.forEach(item => {
                currentBillItems.push({...item}); // Create a copy of each item
            });
        }
        
        // Update the bill table
        updateBillTable();
        
        // Store the invoice being edited
        currentEditingInvoice = invoice;
        
        // Update item select dropdown
        updateItemSelect();
        
        // Update section title to indicate edit mode
        const displayId = invoice.invoiceId || invoice.id || '';
        document.querySelector('#billing h2').innerHTML = '<i class="fas fa-edit"></i> Edit Invoice #' + displayId;
        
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
            billingSection.dataset.editingInvoiceId = displayId;
            billingSection.dataset.originalStatus = invoice.status || 'completed';
        }
        
    } catch (error) {
        console.error('Error in editInvoice:', error);
        alert('Error loading invoice for editing: ' + error.message);
    }
}
