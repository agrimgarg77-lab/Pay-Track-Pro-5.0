// Offline Speech to Text Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Function to add voice input to a single input field
    function addVoiceInputToField(input) {
        // Skip if already has voice input
        if (input.closest('.voice-input-container') || input.hasAttribute('data-voice-added')) {
            return;
        }
        
        // Mark as processed
        input.setAttribute('data-voice-added', 'true');
        
        // Create container
        const container = document.createElement('div');
        container.className = 'voice-input-container';
        container.style.position = 'relative';
        container.style.display = 'inline-flex';
        container.style.alignItems = 'center';
        container.style.width = '100%';
        
        // Create the voice button
        const voiceBtn = document.createElement('button');
        voiceBtn.type = 'button';
        voiceBtn.className = 'voice-btn';
        voiceBtn.style.position = 'absolute';
        voiceBtn.style.right = '5px';
        voiceBtn.style.background = 'none';
        voiceBtn.style.border = 'none';
        voiceBtn.style.padding = '5px';
        voiceBtn.style.cursor = 'pointer';
        voiceBtn.style.color = '#6c757d';
        voiceBtn.title = 'Click to speak';
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        
        // Create status element for feedback
        const statusEl = document.createElement('div');
        statusEl.className = 'voice-status';
        statusEl.style.display = 'none';
        statusEl.style.position = 'absolute';
        statusEl.style.right = '40px';
        statusEl.style.top = '50%';
        statusEl.style.transform = 'translateY(-50%)';
        statusEl.style.padding = '2px 8px';
        statusEl.style.background = '#f8f9fa';
        statusEl.style.borderRadius = '4px';
        statusEl.style.fontSize = '12px';
        statusEl.style.color = '#6c757d';
        
        // Wrap input in container
        input.parentNode.insertBefore(container, input);
        container.appendChild(input);
        container.appendChild(voiceBtn);
        container.appendChild(statusEl);
        
        // Add voice-input class to the input
        input.classList.add('voice-input');
        input.style.paddingRight = '35px'; // Make room for the microphone icon
        input.style.width = '100%'; // Ensure input takes full width of container
        
        // Check if browser supports speech recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            voiceBtn.style.display = 'none';
            return;
        }
        
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        
        // Set language to English (India)
        recognition.lang = 'en-IN';
        
        // Handle voice button click
        voiceBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Toggle listening state
            if (voiceBtn.classList.contains('listening')) {
                recognition.stop();
                voiceBtn.classList.remove('listening');
                voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                voiceBtn.title = 'Click to speak';
                statusEl.style.display = 'none';
                return;
            }
            
            try {
                // Start listening
                recognition.start();
                voiceBtn.classList.add('listening');
                voiceBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
                voiceBtn.title = 'Listening... Click to stop';
                statusEl.textContent = 'Listening...';
                statusEl.style.display = 'block';
                
                // Focus the input field
                input.focus();
                
            } catch (err) {
                console.error('Speech recognition error:', err);
                statusEl.textContent = 'Error: ' + (err.message || 'Unknown error');
                statusEl.style.display = 'block';
                setTimeout(() => { statusEl.style.display = 'none'; }, 3000);
            }
        });
        
        // Handle recognition result
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            
            // Insert text at cursor position or replace selection
            const start = input.selectionStart;
            const end = input.selectionEnd;
            const text = input.value;
            
            input.value = text.substring(0, start) + transcript + text.substring(end);
            
            // Move cursor to the end of the inserted text
            const newCursorPos = start + transcript.length;
            input.setSelectionRange(newCursorPos, newCursorPos);
            
            // Trigger input and change events
            const inputEvent = new Event('input', { bubbles: true });
            input.dispatchEvent(inputEvent);
            input.dispatchEvent(new Event('change'));
            
            // Update status
            statusEl.textContent = 'Done!';
            setTimeout(() => { statusEl.style.display = 'none'; }, 2000);
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            
            // Don't show error if user manually stopped recognition
            if (event.error === 'aborted') return;
            
            voiceBtn.classList.remove('listening');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceBtn.title = 'Click to speak';
            
            let errorMessage = 'Error: ';
            switch(event.error) {
                case 'not-allowed':
                    errorMessage += 'Microphone access was denied. Please allow microphone access in your browser settings.';
                    break;
                case 'audio-capture':
                    errorMessage += 'No microphone was found. Please ensure a microphone is connected.';
                    break;
                case 'not-found':
                    errorMessage += 'Speech recognition is not supported in this browser.';
                    break;
                default:
                    errorMessage += event.error;
            }
            
            statusEl.textContent = errorMessage;
            statusEl.style.display = 'block';
            setTimeout(() => { statusEl.style.display = 'none'; }, 5000);
        };
        
        recognition.onend = function() {
            if (voiceBtn.classList.contains('listening')) {
                voiceBtn.classList.remove('listening');
                voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                voiceBtn.title = 'Click to speak';
                setTimeout(() => { statusEl.style.display = 'none'; }, 2000);
            }
        };
    }
    
    // Function to add voice input to all relevant input fields
    function addVoiceInputToAllFields() {
        // Get all text inputs, search inputs, and textareas
        const inputs = document.querySelectorAll('input[type="text"], input[type="search"], textarea');
        
        // Add voice input to each field
        inputs.forEach(input => {
            // Skip if it's a search input inside a select2 dropdown
            if (input.closest('.select2-search__field')) {
                return;
            }
            
            addVoiceInputToField(input);
        });
    }
    
    // Initial setup
    addVoiceInputToAllFields();
    
    // Also add voice input to dynamically added fields
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes.length) {
                addVoiceInputToAllFields();
            }
        });
    });
    
    // Start observing the document with the configured parameters
    observer.observe(document.body, { childList: true, subtree: true });
});
