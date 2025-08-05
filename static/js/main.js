document.addEventListener('DOMContentLoaded', function() {
    let currentStep = 1;
    const totalSteps = 6;
    const selectedSymptoms = new Set();
    const selectedRegions = new Set();
    let userData = {
        demographics: {},
        history: {},
        symptoms: [],
        detailed_symptoms: {},
        regions: []
    };

    // Initialize the interface
    const init = () => {
        showStep(1);
        setupCardSelection();
        setupNavigation();
        setupSymptomSearch();
        setupAgeInput();
        setupRegionSelection();
    };

    // Navigation
    const updateSidebarNavigation = () => {
        document.querySelectorAll('.nav-item').forEach((item, index) => {
            item.classList.remove('active');
            if (index + 1 === currentStep) {
                item.classList.add('active');
            }
        });
    };

    const showStep = (step) => {
        // Hide all step content
        document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
        
        // Show current step
        const currentStepElement = document.getElementById(`step-${step}`);
        if (currentStepElement) {
            currentStepElement.classList.add('active');
        }
        
        // Update navigation buttons
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        prevBtn.style.display = step === 1 ? 'none' : 'block';
        nextBtn.style.display = step === 6 ? 'none' : 'block';
        
        // Update navigation text
        if (nextBtn) {
            nextBtn.textContent = step === 5 ? 'Get Results' : 'Continue';
        }
        
        updateSidebarNavigation();
        
        // Load content for specific steps
        if (step === 2) {
            loadHistoryQuestions();
        }
    };

    // Card-based selection for gender
    const setupCardSelection = () => {
        const selectionCards = document.querySelectorAll('.selection-card');
        selectionCards.forEach(card => {
            card.addEventListener('click', () => {
                // Remove selection from all cards
                selectionCards.forEach(c => c.classList.remove('selected'));
                // Add selection to clicked card
                card.classList.add('selected');
                
                // Store the selected value
                const value = card.getAttribute('data-value');
                userData.demographics.gender = value;
            });
        });
    };

    // Age input handling
    const setupAgeInput = () => {
        const ageInput = document.getElementById('age');
        if (ageInput) {
            ageInput.addEventListener('input', (e) => {
                userData.demographics.age = e.target.value;
            });
            
            ageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && ageInput.value) {
                    nextStep();
                }
            });
        }
    };

    // Navigation setup
    const setupNavigation = () => {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const backBtn = document.querySelector('.back-btn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', prevStep);
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', nextStep);
        }
        
        if (backBtn) {
            backBtn.addEventListener('click', prevStep);
        }
        
        // Sidebar navigation
        document.querySelectorAll('.nav-item').forEach((item, index) => {
            item.addEventListener('click', () => {
                const targetStep = index + 1;
                if (targetStep <= currentStep || canNavigateToStep(targetStep)) {
                    currentStep = targetStep;
                    showStep(currentStep);
                }
            });
        });
    };

    const canNavigateToStep = (step) => {
        // Only allow navigation to completed steps or the next immediate step
        return step <= currentStep + 1;
    };

    const nextStep = () => {
        if (validateCurrentStep()) {
            if (currentStep < totalSteps) {
                currentStep++;
                showStep(currentStep);
                
                // Handle specific step transitions
                if (currentStep === 5 && (selectedSymptoms.size > 0 || userData.freeTextSymptoms)) {
                    getFollowUpQuestions();
                } else if (currentStep === 6) {
                    analyzeSymptoms();
                }
            }
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            currentStep--;
            showStep(currentStep);
        }
    };

    // Validation
    const validateCurrentStep = () => {
        switch(currentStep) {
            case 1:
                if (!userData.demographics.gender) {
                    alert('Please select your biological sex');
                    return false;
                }
                const age = document.getElementById('age').value;
                if (!age || age < 0 || age > 120) {
                    alert('Please enter a valid age');
                    return false;
                }
                userData.demographics.age = age;
                return true;

            case 2:
                // Validate history questions - at least one answer required
                const selectedRadios = document.querySelectorAll('.history-questions input[type="radio"]:checked');
                if (selectedRadios.length === 0) {
                    alert('Please answer at least one medical history question');
                    return false;
                }
                return true;

            case 3:
                const freeTextSymptoms = document.getElementById('freeTextSymptoms').value.trim();
                if (selectedSymptoms.size === 0 && !freeTextSymptoms) {
                    alert('Please select at least one symptom or describe your symptoms in the text area');
                    return false;
                }
                // Store free text symptoms
                userData.freeTextSymptoms = freeTextSymptoms;
                return true;

            case 4:
                if (selectedRegions.size === 0) {
                    alert('Please select at least one region');
                    return false;
                }
                userData.regions = Array.from(selectedRegions);
                return true;

            default:
                return true;
        }
    };

    // History questions with radio buttons
    const loadHistoryQuestions = () => {
        const historyContainer = document.querySelector('.history-questions');
        const questions = [
            {
                text: "Recent physical injury",
                options: ["Yes", "No", "Don't know"],
                key: "injury"
            },
            {
                text: "Smoking cigarettes",
                options: ["Yes", "No", "Don't know"],
                key: "smoking"
            },
            {
                text: "History of allergy in myself or my family",
                options: ["Yes", "No", "Don't know"],
                key: "allergies"
            },
            {
                text: "Overweight and obesity",
                options: ["Yes", "No", "Don't know"],
                key: "weight"
            },
            {
                text: "Diagnosed diabetes",
                options: ["Yes", "No", "Don't know"],
                key: "diabetes"
            },
            {
                text: "Diagnosed hypertension",
                options: ["Yes", "No", "Don't know"],
                key: "hypertension"
            }
        ];

        historyContainer.innerHTML = '';
        
        questions.forEach(question => {
            const questionDiv = document.createElement('div');
            questionDiv.className = 'medical-history-item';
            
            const questionHeader = document.createElement('div');
            questionHeader.className = 'question-header';
            
            const questionText = document.createElement('div');
            questionText.className = 'question-text';
            questionText.textContent = question.text;
            
            const helpLink = document.createElement('a');
            helpLink.className = 'help-icon-link';
            helpLink.href = '#';
            helpLink.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" class="help-icon">
                    <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zM7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 4.995z"/>
                </svg>
                What does it mean?
            `;
            helpLink.addEventListener('click', (e) => {
                e.preventDefault();
                showQuestionHelp(question.key);
            });
            
            questionHeader.appendChild(questionText);
            questionHeader.appendChild(helpLink);
            
            const optionsDiv = document.createElement('div');
            optionsDiv.className = 'radio-options';
            
            question.options.forEach(option => {
                const optionWrapper = document.createElement('div');
                optionWrapper.className = 'radio-option';
                
                const radioInput = document.createElement('input');
                radioInput.type = 'radio';
                radioInput.className = 'radio-input';
                radioInput.name = question.key;
                radioInput.value = option;
                radioInput.id = `${question.key}-${option.replace(/\s+/g, '-').toLowerCase().replace("'", "")}`;
                
                const radioLabel = document.createElement('label');
                radioLabel.className = 'radio-label';
                radioLabel.htmlFor = radioInput.id;
                radioLabel.textContent = option;
                
                radioInput.addEventListener('change', () => {
                    if (!userData.history) userData.history = {};
                    userData.history[question.key] = option;
                });
                
                optionWrapper.appendChild(radioInput);
                optionWrapper.appendChild(radioLabel);
                optionsDiv.appendChild(optionWrapper);
            });
            
            questionDiv.appendChild(questionHeader);
            questionDiv.appendChild(optionsDiv);
            historyContainer.appendChild(questionDiv);
        });
    };

    const showQuestionHelp = (questionKey) => {
        const helpTexts = {
            'injury': 'Recent physical injury refers to any bodily harm or damage that occurred within the last few weeks or months.',
            'smoking': 'This includes current smoking or a history of regular cigarette smoking.',
            'allergies': 'Allergic diseases include asthma, eczema, hay fever, food allergies, or other allergic reactions in you or your family members.',
            'weight': 'Being overweight means having a body mass index (BMI) over the normal range.',
            'diabetes': 'Diabetes is a condition where blood sugar levels are consistently high.',
            'hypertension': 'Hypertension means high blood pressure, typically 140/90 mmHg or higher.'
        };
        
        alert(helpTexts[questionKey] || 'Help information not available for this question.');
    };

    // Region selection functionality
    const setupRegionSelection = () => {
        const regionCheckboxes = document.querySelectorAll('.region-checkbox');
        const detailBtns = document.querySelectorAll('.details-btn');
        
        regionCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    selectedRegions.add(e.target.value);
                } else {
                    selectedRegions.delete(e.target.value);
                }
            });
        });
        
        detailBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const region = e.target.getAttribute('data-region');
                showRegionDetails(region);
            });
        });
    };

    const showRegionDetails = (region) => {
        // Create a modal or alert with region details
        const regionDetails = {
            'north-america': 'Includes United States, Canada, Mexico, and Central America',
            'central-south-america': 'Includes all countries in Central and South America',
            'europe': 'Includes all European countries',
            'north-africa': 'Includes countries like Egypt, Libya, Tunisia, Algeria, Morocco',
            'central-africa': 'Includes countries in Central Africa like Chad, Central African Republic, Congo',
            'south-africa': 'Includes South Africa and neighboring countries',
            'north-asia': 'Includes Russia, Mongolia, and northern Asian countries',
            'middle-east': 'Includes countries in the Middle East region',
            'central-south-asia': 'Includes India, Pakistan, Afghanistan, and Central Asian countries',
            'australia-oceania': 'Includes Australia, New Zealand, and Pacific Island nations'
        };
        
        alert(regionDetails[region] || 'Region details not available');
    };

    // Symptom search functionality
    const setupSymptomSearch = () => {
        const symptomInput = document.getElementById('symptomInput');
        const symptomSuggestions = document.getElementById('symptomSuggestions');
        let typingTimer;
        let lastQuery = '';
        let cachedSuggestions = new Map();

        if (!symptomInput) return;

        symptomInput.addEventListener('input', () => {
            const query = symptomInput.value.trim().toLowerCase();
            
            if (query.length < 2) {
                symptomSuggestions.style.display = 'none';
                return;
            }

            if (cachedSuggestions.has(query)) {
                displaySuggestions(cachedSuggestions.get(query));
                return;
            }

            if (query !== lastQuery) {
                symptomSuggestions.innerHTML = '<div class="suggestion-loading">Finding matching symptoms...</div>';
                symptomSuggestions.style.display = 'block';
            }

            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                if (query !== lastQuery) {
                    lastQuery = query;
                    getSymptomSuggestions(query);
                }
            }, 300);
        });

        // Close suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!symptomInput.contains(e.target) && !symptomSuggestions.contains(e.target)) {
                symptomSuggestions.style.display = 'none';
            }
        });
    };

    const getSymptomSuggestions = async (input) => {
        try {
            const response = await fetch('/get_symptoms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ input })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const suggestions = await response.json();
            displaySuggestions(suggestions);
        } catch (error) {
            console.error('Error getting suggestions:', error);
            const symptomSuggestions = document.getElementById('symptomSuggestions');
            symptomSuggestions.innerHTML = '<div class="suggestion-error">Unable to load suggestions. Please try again.</div>';
        }
    };

    const displaySuggestions = (suggestions) => {
        const symptomSuggestions = document.getElementById('symptomSuggestions');
        
        if (!suggestions || suggestions.length === 0) {
            symptomSuggestions.innerHTML = '<div class="suggestion-empty">No matching symptoms found</div>';
            symptomSuggestions.style.display = 'block';
            return;
        }

        symptomSuggestions.innerHTML = '';
        suggestions.forEach(symptom => {
            if (!selectedSymptoms.has(symptom)) {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.textContent = symptom;
                div.onclick = () => addSymptom(symptom);
                symptomSuggestions.appendChild(div);
            }
        });
        
        symptomSuggestions.style.display = 'block';
    };

    const addSymptom = (symptom) => {
        selectedSymptoms.add(symptom);
        updateSelectedSymptoms();
        document.getElementById('symptomInput').value = '';
        document.getElementById('symptomSuggestions').style.display = 'none';
    };

    const updateSelectedSymptoms = () => {
        const container = document.getElementById('selectedSymptoms');
        container.innerHTML = '';
        selectedSymptoms.forEach(symptom => {
            const tag = document.createElement('span');
            tag.className = 'symptom-tag';
            tag.innerHTML = `${symptom} <span class="remove" onclick="removeSymptom('${symptom}')">&times;</span>`;
            container.appendChild(tag);
        });
        userData.symptoms = Array.from(selectedSymptoms);
    };

    window.removeSymptom = (symptom) => {
        selectedSymptoms.delete(symptom);
        updateSelectedSymptoms();
    };

    // Follow-up questions
    const getFollowUpQuestions = async () => {
        try {
            // Show loading indicator
            showQuestionLoading();
            
            const response = await fetch('/submit_symptoms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // Hide loading indicator
            hideQuestionLoading();
            
            if (data.completed) {
                currentStep++;
                showStep(currentStep);
                analyzeSymptoms();
            } else if (data.question) {
                displayFollowUpQuestion(data.question);
                updateInterviewProgress();
            } else {
                throw new Error('Invalid response: no question or completion status received');
            }
        } catch (error) {
            console.error('Error getting follow-up questions:', error);
            hideQuestionLoading();
            
            // Show more detailed error message
            const container = document.getElementById('followupQuestions');
            container.innerHTML = `
                <div class="error-message">
                    <h4>Unable to Generate Question</h4>
                    <p>Error: ${error.message}</p>
                    <button class="btn btn-primary mt-3" onclick="getFollowUpQuestions()">Try Again</button>
                    <button class="btn btn-secondary mt-3 ml-2" onclick="skipToResults()">Skip to Results</button>
                </div>
            `;
        }
    };

    // Add function to skip to results if there are issues
    window.skipToResults = () => {
        currentStep = 6;
        showStep(currentStep);
        analyzeSymptoms();
    };

    // Analysis
    const analyzeSymptoms = async () => {
        try {
            // Show loading indicator
            showResultsLoading();
            
            const response = await fetch('/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }
            
            const analysis = await response.json();
            
            // Hide loading indicator
            hideResultsLoading();
            
            displayAnalysis(analysis);
        } catch (error) {
            console.error('Error analyzing symptoms:', error);
            hideResultsLoading();
            
            const container = document.getElementById('analysisResults');
            container.innerHTML = `
                <div class="error-message">
                    <h4>Unable to Analyze Symptoms</h4>
                    <p>Error: ${error.message}</p>
                    <button class="btn btn-primary mt-3" onclick="analyzeSymptoms()">Try Again</button>
                </div>
            `;
        }
    };

    const displayAnalysis = (analysis) => {
        const container = document.getElementById('analysisResults');
        
        let html = '<div class="analysis-content">';
        
        if (analysis.conditions && analysis.conditions.length > 0) {
            html += '<h3>Possible Conditions</h3>';
            analysis.conditions.forEach(condition => {
                html += `
                    <div class="condition-item">
                        <div class="condition-header">
                            <h4 class="condition-name">${condition.name}</h4>
                            <span class="confidence-badge">${condition.confidence}% confidence</span>
                        </div>
                        <p>${condition.explanation}</p>
                    </div>
                `;
            });
        }
        
        if (analysis.tests && analysis.tests.length > 0) {
            html += '<h3>Recommended Tests</h3>';
            analysis.tests.forEach(test => {
                html += `
                    <div class="condition-item">
                        <div class="condition-header">
                            <h4 class="condition-name">${test.name}</h4>
                            <span class="confidence-badge">${test.confidence}% confidence</span>
                        </div>
                        <p>${test.explanation}</p>
                        <small class="text-muted">Priority: ${test.priority}</small>
                    </div>
                `;
            });
        }
        
        if (analysis.urgency) {
            html += `<h3>Urgency Level: <span class="urgency-${analysis.urgency}">${analysis.urgency.toUpperCase()}</span></h3>`;
        }
        
        html += '</div>';
        container.innerHTML = html;
    };

    // Progress tracking functions
    const updateInterviewProgress = () => {
        const progressContainer = document.getElementById('interviewProgress');
        const currentQuestionSpan = document.getElementById('currentQuestion');
        const progressPercentage = document.querySelector('.progress-percentage');
        const progressFill = document.getElementById('progressFill');
        
        // Calculate current question number (number of answered questions + 1)
        const answeredQuestions = Object.keys(userData.detailed_symptoms || {}).length;
        const currentQuestionNumber = answeredQuestions + 1;
        const percentage = Math.min((currentQuestionNumber / 5) * 100, 100);
        
        // Update UI
        currentQuestionSpan.textContent = currentQuestionNumber;
        progressPercentage.textContent = `${Math.round(percentage)}%`;
        progressFill.style.width = `${percentage}%`;
        
        // Show progress container
        progressContainer.style.display = 'block';
    };

    const showQuestionLoading = () => {
        const loadingContainer = document.getElementById('questionLoading');
        const questionsContainer = document.getElementById('followupQuestions');
        
        loadingContainer.style.display = 'block';
        questionsContainer.style.display = 'none';
    };

    const hideQuestionLoading = () => {
        const loadingContainer = document.getElementById('questionLoading');
        const questionsContainer = document.getElementById('followupQuestions');
        
        loadingContainer.style.display = 'none';
        questionsContainer.style.display = 'block';
    };

    const showResultsLoading = () => {
        const loadingContainer = document.getElementById('resultsLoading');
        const resultsContainer = document.getElementById('analysisResults');
        
        loadingContainer.style.display = 'block';
        resultsContainer.style.display = 'none';
    };

    const hideResultsLoading = () => {
        const loadingContainer = document.getElementById('resultsLoading');
        const resultsContainer = document.getElementById('analysisResults');
        
        loadingContainer.style.display = 'none';
        resultsContainer.style.display = 'block';
    };

    const displayFollowUpQuestion = (question) => {
        const container = document.getElementById('followupQuestions');
        container.innerHTML = '';
        
        const questionContainer = document.createElement('div');
        questionContainer.className = 'question-container';
        
        const questionText = document.createElement('h3');
        questionText.textContent = question.question;
        questionContainer.appendChild(questionText);

        // Create input based on question type
        let inputElement;
        if (question.type === 'slider') {
            inputElement = createSliderInput();
        } else if (question.type === 'checkbox') {
            inputElement = createCheckboxInput(question.options);
        } else if (question.type === 'radio') {
            inputElement = createRadioInput(question.options);
        } else if (question.type === 'multiple_choice') {
            inputElement = createMultipleChoiceInput(question.options);
        } else {
            inputElement = createTextInput();
        }
        
        questionContainer.appendChild(inputElement);
        
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-primary';
        submitBtn.textContent = 'Submit Answer';
        submitBtn.onclick = () => submitFollowUpAnswer(question);
        questionContainer.appendChild(submitBtn);
        
        container.appendChild(questionContainer);
    };

    const createRadioInput = (options) => {
        const container = document.createElement('div');
        container.className = 'radio-options-interview';
        
        options.forEach((option, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'radio-option-interview';
            
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.id = `interview-option-${index}`;
            radio.name = 'interview-radio';
            radio.value = option;
            radio.className = 'radio-input-interview';
            
            const label = document.createElement('label');
            label.htmlFor = `interview-option-${index}`;
            label.textContent = option;
            label.className = 'radio-label-interview';
            
            wrapper.appendChild(radio);
            wrapper.appendChild(label);
            container.appendChild(wrapper);
        });
        
        return container;
    };

    const createMultipleChoiceInput = (options) => {
        const container = document.createElement('div');
        container.className = 'multiple-choice-options';
        
        options.forEach((option, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'multiple-choice-btn';
            button.textContent = option;
            button.value = option;
            button.id = `choice-${index}`;
            
            button.addEventListener('click', () => {
                // Remove selection from all buttons
                container.querySelectorAll('.multiple-choice-btn').forEach(btn => 
                    btn.classList.remove('selected'));
                // Select clicked button
                button.classList.add('selected');
            });
            
            container.appendChild(button);
        });
        
        return container;
    };

    const createSliderInput = () => {
        const container = document.createElement('div');
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '1';
        slider.max = '10';
        slider.value = '5';
        slider.id = 'current-question';
        slider.className = 'form-range';
        
        const valueDisplay = document.createElement('div');
        valueDisplay.textContent = '5';
        valueDisplay.style.textAlign = 'center';
        valueDisplay.style.marginTop = '1rem';
        
        slider.addEventListener('input', (e) => {
            valueDisplay.textContent = e.target.value;
        });
        
        container.appendChild(slider);
        container.appendChild(valueDisplay);
        return container;
    };

    const createCheckboxInput = (options) => {
        const container = document.createElement('div');
        options.forEach(option => {
            const wrapper = document.createElement('div');
            wrapper.style.marginBottom = '0.5rem';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `option-${option}`;
            checkbox.value = option;
            
            const label = document.createElement('label');
            label.htmlFor = `option-${option}`;
            label.textContent = option;
            label.style.marginLeft = '0.5rem';
            
            wrapper.appendChild(checkbox);
            wrapper.appendChild(label);
            container.appendChild(wrapper);
        });
        return container;
    };

    const createTextInput = () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.id = 'current-question';
        input.className = 'form-control';
        input.style.marginBottom = '1rem';
        return input;
    };

    const submitFollowUpAnswer = async (question) => {
        let answer;
        if (question.type === 'checkbox') {
            const checkedBoxes = document.querySelectorAll('#followupQuestions input[type="checkbox"]:checked');
            answer = Array.from(checkedBoxes).map(cb => cb.value);
        } else if (question.type === 'radio') {
            const selectedRadio = document.querySelector('#followupQuestions input[type="radio"]:checked');
            answer = selectedRadio ? selectedRadio.value : '';
        } else if (question.type === 'multiple_choice') {
            const selectedChoice = document.querySelector('#followupQuestions .multiple-choice-btn.selected');
            answer = selectedChoice ? selectedChoice.value : '';
        } else {
            const input = document.getElementById('current-question');
            answer = input.value;
        }

        // Validate answer
        if (!answer || (Array.isArray(answer) && answer.length === 0)) {
            alert('Please provide an answer before continuing.');
            return;
        }

        if (!userData.detailed_symptoms) {
            userData.detailed_symptoms = {};
        }
        userData.detailed_symptoms[question.question] = answer;

        await getFollowUpQuestions();
    };

    // Initialize the application
    init();
});