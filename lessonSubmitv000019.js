var lessonplanSubmit = document.getElementById("submit-lesson-plan");
class LessonPlanForm {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 2;
        this.form = document.getElementById('lessonPlanForm');
        this.nextBtn = document.getElementById('nextBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.submitBtn = document.getElementById('submit-lesson-plan');
        this.progressFill = document.getElementById('progressFill');
        this.initEventListeners();
        this.updateProgress();
    }
    initEventListeners() {
        this.nextBtn.addEventListener('click', () => this.nextStep());
        this.prevBtn.addEventListener('click', () => this.prevStep());
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.form.addEventListener('input', (e) => this.clearError(e.target));
        this.form.addEventListener('change', (e) => this.clearError(e.target));
    }
    validateStep(step) {
        const currentStepElement = document.querySelector(`.step[data-step="${step}"]`);
        const requiredFields = currentStepElement.querySelectorAll('[required]');
        let isValid = true;
        requiredFields.forEach(field => {
            if (field.offsetParent === null || field.style.display === 'none') {
                return;
            }
            if (!field.value.trim()) {
                this.showError(field, `This field is required`);
                isValid = false;
            } else {
                this.clearError(field);
            }
        });
        if (step === 1) {
            const period = document.getElementById('period')?.value;
            if (period === 'custom_distribution') {
                if (typeof window.validateDistribution === 'function' && !window.validateDistribution()) {
                    if (typeof showLessonNotification === 'function') {
                        showLessonNotification("Time distribution must match the selected session type", "warning");
                    }
                    isValid = false;
                }
            }
        }
        return isValid;
    }
    validateAllFields() {
        const isBaseline = document.getElementById('subject')?.value === 'Baseline';
        const dateOption = document.getElementById('dateOption')?.value;
        const date = dateOption === 'set' ? document.getElementById('date')?.value : 'skip';
        const topicLesson = isBaseline ? this.getValue('topicLesson') : document.getElementById('topicLesson')?.value;
        const compLesson = isBaseline ? this.getValue('compLesson') : document.getElementById('compLesson')?.value;
        const mainlesson = isBaseline ? this.getValue('mainlesson') : document.getElementById('mainlesson')?.value;
        const refLesson = isBaseline ? this.getValue('refLesson') : document.getElementById('refLesson')?.value;
        const hourCodes = document.getElementById("hourCodes")?.value;
        const minCodes = document.getElementById("minCodes")?.value;
        const school = document.getElementById("school")?.value;
        const teacherName = document.getElementById("teacherName")?.value;
        const subject = document.getElementById("subject")?.value;
        const classes = document.getElementById("classes")?.value;
        const streams = document.getElementById("streams")?.value;
        const period = document.getElementById("period")?.value;
        const studentsOption = document.getElementById("studentsOption")?.value;
        const femaleReg = studentsOption === "set" ? document.getElementById("femaleReg")?.value : "skip";
        const maleReg = studentsOption === "set" ? document.getElementById("maleReg")?.value : "skip";
        const femalePres = studentsOption === "set" ? document.getElementById("femalePres")?.value : "skip";
        const malePres = studentsOption === "set" ? document.getElementById("malePres")?.value : "skip";
        const specificLesson = document.getElementById("specificLesson")?.value;
        const tlmaterials = document.getElementById("tlmaterials")?.value;
        const wrdImp1 = document.getElementById("wrdImp1")?.value;
        const wrdImp2 = document.getElementById("wrdImp2")?.value;
        let customFieldsValid = true;
        if (period === 'custom_duration') {
            const customMinutes = document.getElementById("customMinutes")?.value;
            const periodType = document.getElementById("periodType")?.value;
            customFieldsValid = customMinutes && periodType;
        } else if (period === 'custom_distribution') {
            const distributionType = document.getElementById("distributionType")?.value;
            const customTotal = distributionType === 'custom' ? document.getElementById("customTotalMinutes")?.value : true;
            customFieldsValid = distributionType && customTotal && validateDistribution();
        }
        if (
            !hourCodes || !minCodes || !school || !teacherName || (dateOption === 'set' && !date) || 
            !subject || !classes || !streams || !period || !customFieldsValid ||
            (studentsOption === 'set' && (!femaleReg || !maleReg || !femalePres || !malePres)) ||
            !topicLesson || !compLesson || !mainlesson || 
            !refLesson || !specificLesson || !tlmaterials || !wrdImp1 || !wrdImp2
        ) {
            return false; 
        }
        return true; 
    }
    getValue(fieldId) {
        const isBaseline = document.getElementById('subject')?.value === 'Baseline';
        if (isBaseline) {
            const textInput = document.querySelector(`input[type="text"][name="${fieldId}"]`);
            if (textInput && textInput.style.display !== 'none') {
                return textInput.value;
            }
        }
        const element = document.getElementById(fieldId);
        return element ? element.value : '';
    }
    showError(field, message) {
        field.classList.add('error');
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }
    clearError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.style.display = 'none';
        }
    }
    nextStep() {
        if (this.validateStep(this.currentStep)) {
            if (this.currentStep < this.totalSteps) {
                const prevStep = this.currentStep;
                this.currentStep++;
                this.updateStep();
                const stepNames = ['','Schedule','Syllabus'];
                showStepNotification(prevStep + 1, this.totalSteps, stepNames[this.currentStep] || `Step ${this.currentStep}`);
            }
        }
    }
    prevStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateStep();
        }
    }
    updateStep() {
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });
        document.querySelector(`.step[data-step="${this.currentStep}"]`).classList.add('active');
        document.querySelectorAll('.step-indicator').forEach((indicator, index) => {
            indicator.classList.remove('active', 'completed');
            if (index + 1 < this.currentStep) {
                indicator.classList.add('completed');
            } else if (index + 1 === this.currentStep) {
                indicator.classList.add('active');
            }
        });
        document.querySelectorAll('.step-label').forEach((label, index) => {
            label.classList.remove('active');
            if (index + 1 === this.currentStep) {
                label.classList.add('active');
            }
        });
        this.prevBtn.style.display = this.currentStep > 1 ? 'block' : 'none';
        this.nextBtn.style.display = this.currentStep < this.totalSteps ? 'block' : 'none';
        this.submitBtn.style.display = this.currentStep === this.totalSteps ? 'block' : 'none';
        this.updateProgress();
    }
    updateProgress() {
        const progress = ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
        this.progressFill.style.width = `${progress}%`;
    }
    handleSubmit(e) {
        e.preventDefault();
        if (!this.validateAllFields()) {
            alert("Make sure You Fill all required selection and space and then click 'SUBMIT'");
            return; 
        }
        if (this.validateStep(this.currentStep)) {
            this.clearSavedData();
            if (typeof updateContent === 'function') {
                updateContent();
            }
            this.showSuccessMessage();
        }
    }
    showSuccessMessage() {
        const container = document.querySelector('.container');
        const successPageHTML = `
            <div class="success-page" style="text-align: center; padding: 40px 20px;">
                <div style="max-width: 600px; margin: 0 auto;">
                    <div style="width: 100px; height: 100px; background: #42b72a; display: flex; align-items: center; justify-content: center; margin: 0 auto 30px;">
                        <i class="bi bi-check-lg" style="color: white; font-size: 50px;"></i>
                    </div>
                    <h2 style="color: #42b72a; margin-bottom: 20px;">Lesson Plan Created Successfully!</h2>
                    <p style="color: #65676b; font-size: 1.125rem; margin-bottom: 30px; text-transform: capitalize; font-weight: 600;">
                        Your lesson plan has been successfully created and saved!
                    </p>
                    <div style="margin: 30px 0;">
                        <button id="createNewBtn" class="btn btn-primary" style="background: #1877f2; color: white; border: none; padding: 12px 24px; font-size: 1rem; cursor: pointer; margin-right: 12px;">
                            Create New Lesson Plan
                        </button>
                        <button id="viewFormBtn" class="btn btn-secondary" style="background: #e4e6eb; color: #050505; border: none; padding: 12px 24px; font-size: 1rem; cursor: pointer;">
                            View Form Data
                        </button>
                    </div>
                    <div style="margin-top: 30px; padding: 18px; background: #f7f8fa;">
                        <p style="color: #65676b; font-size: 0.875rem;">Thank you for using our lesson plan creator!</p>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML = successPageHTML;
        document.getElementById('createNewBtn').addEventListener('click', () => {
            createNewLessonPlan();
        });
        document.getElementById('viewFormBtn').addEventListener('click', () => {
            this.showFormData();
        });
    }
    showFormData() {
        const formData = this.getFormData();
        let dataHTML = '<div style="text-align: left; max-width: 800px; margin: 0 auto;">';
        dataHTML += '<h3 style="color: #050505; margin-bottom: 20px;">Lesson Plan Details</h3>';
        Object.entries(formData).forEach(([key, value]) => {
            if (value) {
                const label = this.getFieldLabel(key);
                dataHTML += `<p style="margin: 10px 0; padding: 10px; background: #f7f8fa;"><strong>${label}:</strong> ${value}</p>`;
            }
        });
        dataHTML += '<button onclick="history.back()" style="margin-top: 20px; padding: 10px 20px; background: #e4e6eb; color: #050505; border: none; cursor: pointer;">Back to Success Page</button>';
        dataHTML += '</div>';
        const container = document.querySelector('.container');
        container.innerHTML = dataHTML;
    }
    getFormData() {
        const formData = {};
        const formElements = this.form.querySelectorAll('input, select');
        formElements.forEach(element => {
            if (element.name || element.id) {
                const key = element.name || element.id;
                formData[key] = element.value;
            }
        });
        return formData;
    }
    getFieldLabel(fieldName) {
        const labelMap = {
            'hourCodes': 'Hour',
            'minCodes': 'Minutes',
            'school': 'School',
            'teacherName': 'Teacher Name',
            'date': 'Date',
            'subject': 'Subject',
            'classes': 'Class',
            'streams': 'Stream',
            'period': 'Period',
            'femaleReg': 'Female Registered',
            'maleReg': 'Male Registered',
            'femalePres': 'Female Present',
            'malePres': 'Male Present',
            'specificLesson': 'Specific Lesson',
            'tlmaterials': 'Teaching Materials',
            'wrdImp1': 'Word/Improvement 1',
            'wrdImp2': 'Word/Improvement 2'
        };
        return labelMap[fieldName] || fieldName;
    }
    saveFormData() {
        const formData = {};
        const formElements = this.form.querySelectorAll('input, select');
        formElements.forEach(element => {
            if (element.name || element.id) {
                const key = element.name || element.id;
                formData[key] = element.value;
            }
        });
        const dataToSave = {
            formData: formData,
            timestamp: new Date().toISOString(),
            currentStep: this.currentStep
        };
        try {
            localStorage.setItem('lessonPlanFormData', JSON.stringify(dataToSave));
        } catch (error) {
        }
    }
    loadSavedData() {
        try {
            const savedData = localStorage.getItem('lessonPlanFormData');
            if (savedData) {
                const parsedData = JSON.parse(savedData);
                const { formData, timestamp } = parsedData;
                const savedDate = new Date(timestamp);
                const currentDate = new Date();
                const daysDifference = (currentDate - savedDate) / (1000 * 60 * 60 * 24);
                if (daysDifference > 7) {
                    this.clearSavedData();
                    return;
                }
                Object.keys(formData).forEach(key => {
                    const element = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
                    if (element && formData[key]) {
                        element.value = formData[key];
                        element.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                });
                this.showDataLoadedNotification();
            }
        } catch (error) {
            this.clearSavedData();
        }
    }
    clearSavedData() {
        try {
            localStorage.removeItem('lessonPlanFormData');
        } catch (error) {
        }
    }
    showDataLoadedNotification() {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #42b72a;
            color: white;
            padding: 14px 18px;
            z-index: 1000;
            font-size: 0.875rem;
            animation: slideIn 0.3s ease;
        `;
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="bi bi-check-circle-fill"></i>
                <span>Previous data restored successfully!</span>
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 1.125rem; cursor: pointer; margin-left: 10px;"><i class="bi bi-x-lg"></i></button>
            </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}
function setupAutoFocusNext() {
    const formElements = document.querySelectorAll('#lessonPlanForm input, #lessonPlanForm select');
    formElements.forEach((element, index) => {
        let typingTimer;
        let isUserTyping = false;
        if (element.type === 'text' || element.type === 'number' || element.type === 'date') {
            element.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    clearTimeout(typingTimer);
                    isUserTyping = false;
                    moveToNextField(element, formElements, index);
                    return;
                }
                const navigationKeys = ['Tab', 'Shift', 'Ctrl', 'Alt', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
                if (!navigationKeys.includes(e.key)) {
                    isUserTyping = true;
                }
            });
            element.addEventListener('input', function() {
                const currentValue = element.value.trim();
                clearTimeout(typingTimer);
                if (currentValue.length === 0) {
                    isUserTyping = false;
                    return;
                }
                const isLikelyComplete = checkIfEntryComplete(element, currentValue);
                if (isLikelyComplete) {
                    typingTimer = setTimeout(() => {
                        if (element.value.trim() === currentValue && !isUserTyping) {
                            moveToNextField(element, formElements, index);
                        }
                        isUserTyping = false;
                    }, 1500);
                } else {
                    typingTimer = setTimeout(() => {
                        isUserTyping = false;
                    }, 2000);
                }
            });
            element.addEventListener('blur', function() {
                clearTimeout(typingTimer);
                isUserTyping = false;
            });
        }
        if (element.tagName === 'SELECT') {
            element.addEventListener('change', function() {
                moveToNextField(element, formElements, index);
            });
        }
    });
}
function checkIfEntryComplete(element, value) {
    const fieldType = element.type;
    const fieldName = element.name || element.id;
    if (fieldType === 'date') {
        return value.length >= 10;
    }
    if (fieldType === 'number') {
        const num = parseInt(value);
        return !isNaN(num) && num >= 0;
    }
    if (fieldType === 'text') {
        if (fieldName.includes('Name') || fieldName.includes('name')) {
            return value.length >= 2 && /[a-zA-Z]/.test(value);
        }
        if (fieldName.includes('school')) {
            return value.length >= 3 && /[a-zA-Z]/.test(value);
        }
        if (fieldName.includes('material') || fieldName.includes('activity') || fieldName.includes('specific')) {
            return value.length >= 5 && /[a-zA-Z]/.test(value);
        }
        return value.length >= 2;
    }
    return false;
}
function moveToNextField(currentElement, allElements, currentIndex) {
    if (currentElement.value.trim() !== '') {
        for (let i = currentIndex + 1; i < allElements.length; i++) {
            const nextElement = allElements[i];
            const currentStep = document.querySelector('.step.active');
            if (currentStep && currentStep.contains(nextElement)) {
                nextElement.focus();
                break;
            }
        }
    }
}
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
document.addEventListener('DOMContentLoaded', function() {
    window.lessonPlanFormInstance = new LessonPlanForm();
    const today = new Date().toISOString().split('T')[0];
    const dateField = document.getElementById('date');
    if (dateField) {
        dateField.value = today;
    }
    setupAutoFocusNext();
    const form = document.getElementById('lessonPlanForm');
    if (form) {
        window.lessonPlanFormInstance.loadSavedData();
        form.addEventListener('input', () => window.lessonPlanFormInstance.saveFormData());
        form.addEventListener('change', () => window.lessonPlanFormInstance.saveFormData());
    }
});
function injectSuccessPanel(){
  if (document.getElementById('panel-success')) return;
  var panel = document.createElement('div');
  panel.className = 'main-panel';
  panel.id = 'panel-success';
  var contentInner = document.querySelector('.content-inner');
  if (contentInner) contentInner.appendChild(panel);
}

function injectSuccessPanelStyles(){
  if (document.getElementById('successPanelStyles')) return;
  var s = document.createElement('style');
  s.id = 'successPanelStyles';
  s.textContent = `
    .success-btn-row{
      display:flex;
      flex-wrap:wrap;
      gap:8px;
      margin-bottom:16px;
    }
    .success-btn-row .sow-tool-btn{
      flex:1 1 calc(50% - 8px);
      justify-content:center;
      min-width:160px;
    }
    @media (max-width:768px){
      .success-btn-row{
        flex-direction:column;
        gap:8px;
      }
      .success-btn-row .sow-tool-btn{
        flex:1 1 auto;
        width:100%;
      }
    }
  `;
  document.head.appendChild(s);
}

lessonplanSubmit.addEventListener('click', function (mySb) {
    mySb.preventDefault();
    updateContent();

    injectSuccessPanel();
    injectSuccessPanelStyles();          // ← add this
    var panel = document.getElementById('panel-success');

    panel.innerHTML = `
      <div class="panel-header">
        <h2><i class="bi bi-check-circle-fill" style="color:var(--green);"></i> Lesson Plan Created</h2>
        <p>Your lesson plan is ready. Download it or start a new one.</p>
      </div>
      <div class="panel-body">
        <div class="success-btn-row">
          <button id="downloadPdfBtn" class="sow-tool-btn primary">
            <i class="bi bi-download"></i> Download PDF
          </button>
          <button id="backBtn" class="sow-tool-btn neutral">
            <i class="bi bi-arrow-left-circle"></i> Back to Saved Data
          </button>
          <button id="newLessonBtn" class="sow-tool-btn accent">
            <i class="bi bi-plus-circle"></i> New Lesson Plan
          </button>
        </div>
        <div id="thankYouNote" style="display:none;margin-top:4px;padding:12px 14px;background:var(--surface2,#f5f5f5);border-left:3px solid var(--green,#42b72a);font-size:.82rem;line-height:1.5;color:var(--text,#222);">
          <strong><i class="bi bi-heart-fill" style="color:var(--green,#42b72a);"></i> Thank you for using AcademixPoint!</strong><br>
          <span style="color:var(--text2,#555);">Your lesson plan PDF has been downloaded. We are glad to support your teaching.</span>
        </div>
      </div>
    `;

    showPanel('success');

    var downloadBtn  = document.getElementById('downloadPdfBtn');
    var backBtn       = document.getElementById('backBtn');
    var newLessonBtn  = document.getElementById('newLessonBtn');

    let _pdfDownloaded = false;
    function _doDownload(onSuccess) {
        const lessonContent = document.querySelector('#lessonTemp, .lesson-content, .lesson-template');
        if (lessonContent) {
            lessonContent.style.display = 'block';
            lessonContent.style.visibility = 'visible';
        }
        downloadDocument(onSuccess);
    }
    function _markAsDownloaded() {
        _pdfDownloaded = true;
        downloadBtn.innerHTML = '<i class="bi bi-download"></i> <span>Download Again (Backup Copy)</span>';
        downloadBtn.style.background = 'var(--gold)';
        var thanks = document.getElementById('thankYouNote');
        if (thanks) thanks.style.display = 'block';
    }

    downloadBtn.addEventListener('click', function() {
        if (!_pdfDownloaded) {
            _doDownload(_markAsDownloaded);
        } else {
            showConfirmationModal({
                title: "Download Again?",
                message: "You have already downloaded this PDF.\n\nDo you want to download it again as a backup copy?",
                confirmText: "Yes, Download Again",
                confirmClass: "modal-btn-primary",
                onConfirm: function() { _doDownload(); }
            });
        }
    });

    backBtn.addEventListener('click', function() {
        showConfirmationModal({
            title: "Go Back to Saved Data?",
            message: "Are you sure you want to go back?\n\nYou will return to Stage 1 with your saved data. The lesson plan view will close.",
            confirmText: "Yes, Go Back",
            confirmClass: "modal-btn-primary",
            onConfirm: function() {
                // keep saved data, then restart at Stage 1 (saved data is restored on load)
                try {
                    if (window.lessonPlanFormInstance) window.lessonPlanFormInstance.saveFormData();
                } catch (e) {}
                location.reload();
            }
        });
    });

    newLessonBtn.addEventListener('click', function() {
        createNewLessonPlan();
    });

    recordLessonPlanToTracker();
    showModernAlert("Lesson plan generated successfully!", "success");
});
function showModernAlert(message, type = "info") {
    const existingAlert = document.querySelector('.modern-alert');
    if (existingAlert) existingAlert.remove();
    const alert = document.createElement('div');
    alert.className = `modern-alert alert-${type}`;
    alert.innerHTML = `
        <div class="alert-content">
            <span class="alert-icon">${getAlertIcon(type)}</span>
            <span class="alert-message">${message}</span>
        </div>
    `;
    document.body.appendChild(alert);
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 3000);
}
function getAlertIcon(type) {
    const icons = {
        success: '<i class="bi bi-check-circle-fill"></i>',
        warning: '<i class="bi bi-exclamation-triangle-fill"></i>',
        error: '<i class="bi bi-x-circle-fill"></i>',
        info: '<i class="bi bi-info-circle-fill"></i>'
    };
    return icons[type] || icons.info;
}

function validateFields() {
    const isBaseline = document.getElementById("subject")?.value === 'Baseline';
    function getValue(fieldId) {
        if (isBaseline) {
            const textInput = document.querySelector(`input[type="text"][name="${fieldId}"]`);
            if (textInput && textInput.style.display !== 'none') {
                return textInput.value;
            }
        }
        const element = document.getElementById(fieldId);
        return element ? element.value : '';
    }
    const hourCodes = document.getElementById("hourCodes")?.value;
    const minCodes = document.getElementById("minCodes")?.value;
    const school = document.getElementById("school")?.value;
    const teacherName = document.getElementById("teacherName")?.value;
    const dateOption = document.getElementById("dateOption")?.value;
    const date = dateOption === 'set' ? document.getElementById("date")?.value : 'valid';
    const subject = document.getElementById("subject")?.value;
    const classes = document.getElementById("classes")?.value;
    const streams = document.getElementById("streams")?.value;
    const period = document.getElementById("period")?.value;
    const studentsOption = document.getElementById("studentsOption")?.value;
    const femaleReg = studentsOption === "set" ? document.getElementById("femaleReg")?.value : "skip";
    const maleReg = studentsOption === "set" ? document.getElementById("maleReg")?.value : "skip";
    const femalePres = studentsOption === "set" ? document.getElementById("femalePres")?.value : "skip";
    const malePres = studentsOption === "set" ? document.getElementById("malePres")?.value : "skip";
    const specificLesson = document.getElementById("specificLesson")?.value;
    const tlmaterials = document.getElementById("tlmaterials")?.value;
    const wrdImp1 = getValue("wrdImp1");
    const wrdImp2 = getValue("wrdImp2");
    const topicLesson = getValue("topicLesson");
    const compLesson = getValue("compLesson");
    const mainlesson = getValue("mainlesson");
    const refLesson = getValue("refLesson");
    if (
        !hourCodes || !minCodes || !school || !teacherName || !date || !subject || !classes || 
        !streams || !period || 
        (studentsOption === 'set' && (!femaleReg || !maleReg || !femalePres || !malePres)) ||
        !specificLesson || !tlmaterials || !wrdImp1 || !wrdImp2 ||
        !topicLesson || !compLesson || !mainlesson || !refLesson
    ) {
        return false; 
    }
    return true; 
}
function userLoadd() {
    document.getElementById("wordToshow").innerText="Thanks!  Your lesson plan will download shortly, please be patient";
    document.getElementById("videoDiv").style.display="block";
    document.getElementById("adDiv").style.display="none";
    document.getElementById("refreshBtn").style.display="block";
    document.getElementById('downloadPdfBtn').style.display="block";
    document.getElementById('downloadPdfBtn').innerText="download lesson plan again";
    document.getElementById("gotoEdit").style.display="none";
}

function downloadDocument(onSuccess) {
    let subjectLook  = document.getElementById('subject')?.value        || "Downloaded";
    let activityLook = document.getElementById('specificLesson')?.value || "Lesson Plan";
    let defaultName1 = `${subjectLook} ${activityLook}`;
    let defaultName  = defaultName1.trim().replace(/\s+/g, "_");

    showDocumentNameModal(defaultName1, (documentName) => {
        const finalName = documentName.trim() === "" ? defaultName : documentName.trim().replace(/\s+/g, "_");
        showPdfLoader();

        setTimeout(() => {
            try {
                buildAndDownloadPdf(finalName, onSuccess);
            } catch(e) {
                hidePdfLoader();
                showLessonNotification("Failed to generate PDF. Please try again.", "error");
            }
        }, 150);
    });
}

function buildAndDownloadPdf(filename, onSuccess) {
    function t(id) {
        const el = document.getElementById(id);
        return el ? (el.innerText || el.textContent || '').trim() : '';
    }
    function h(id) {
        const el = document.getElementById(id);
        if (!el) return '';
        return el.innerHTML
            .replace(/<i\b[^>]*>/gi,'').replace(/<\/i>/gi,'')
            .replace(/<b\b[^>]*>/gi,'').replace(/<\/b>/gi,'')
            .replace(/<strong\b[^>]*>/gi,'').replace(/<\/strong>/gi,'')
            .replace(/<br\s*\/?>/gi,' ')
            .replace(/<[^>]+>/g,'')
            .trim();
    }
    function formatDate(raw) {
        if (!raw) return '';
        const s   = raw.trim();
        const iso = s.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
        if (iso) return `${iso[3].padStart(2,'0')}.${iso[2].padStart(2,'0')}.${iso[1]}`;
        const dmy = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/);
        if (dmy) {
            const yy = dmy[3].length === 2 ? '20' + dmy[3] : dmy[3];
            return `${dmy[1].padStart(2,'0')}.${dmy[2].padStart(2,'0')}.${yy}`;
        }
        return s;
    }
    function lbl(raw) { return raw.replace(/:+\s*$/, '').toUpperCase() + ' :'; }

    const d = {
        title:       t('andalio')          || 'LESSON PLAN',
        lShule:      t('ShuleJina')         || 'SCHOOL NAME',
        school:      t('schoolNm'),
        lTeacher:    t('jinaMwalimu')       || "TEACHER'S NAME",
        teacher:     t('lessonTch'),
        lClass:      t('darasa')            || 'CLASS',
        classVal:    t('lessonClss'),
        stream:      t('lessonStrm'),
        lSubject:    t('somo')              || 'SUBJECT',
        subject:     t('lessonSbjt'),
        lTime:       t('muda')              || 'TIME',
        time:        t('lessonTm'),
        lDate:       t('tarehe')            || 'DATE',
        date:        formatDate(t('lessonDt')),
        lIdadi:      t('idadi')             || 'NUMBER OF STUDENTS',
        lSajiliwa:   t('sajiliwa')          || 'REGISTERED',
        lFika:       t('fika')              || 'PRESENT',
        lGirls:      t('wasichana')         || 'GIRLS',
        lBoys:       t('wavulana')          || 'BOYS',
        lTotal:      t('jumla')             || 'TOTAL',
        lGirls1:     t('wasichana1')        || 'GIRLS',
        lBoys1:      t('wavulana1')         || 'BOYS',
        lTotal1:     t('jumla1')            || 'TOTAL',
        flReg:       t('flReg'),
        mlReg:       t('mlReg'),
        stRegt:      t('stRegt'),
        flPr:        t('flPr'),
        mlPr:        t('mlPr'),
        stPrt:       t('stPrt'),
        lUjuzi:      t('ujuzi')             || 'MAIN COMPETENCE',
        lLengoKuu:   t('lengoKuu')          || 'SPECIFIC COMPETENCE',
        lMadaNdogo:  t('madaNdogo')         || 'MAIN ACTIVITY',
        lMahususi:   t('lengoMahususi')     || 'SPECIFIC ACTIVITIES',
        lNukuu:      t('nukuu')             || 'T & L RESOURCES',
        lRejea:      t('rejea')             || 'REFERENCES',
        sylbsMnObj:  t('sylbsMnObj'),
        sylbsCmp:    t('sylbsCmp'),
        sylbsSbtp:   t('sylbsSbtp'),
        sylbsSpobj:  t('sylbsSpobj'),
        sylbsMts:    t('sylbsMts'),
        sylbsRfrs:   h('sylbsRfrs'),
        lKichwa:     t('kichwa-habari')     || 'TEACHING AND LEARNING PROCESS',
        lHatua:      t('hatua')             || 'STAGES',
        lMudaDakika: t('muda-dakika')       || 'TIME (MIN)',
        lMwalimu:    t('mwalimu')           || 'TEACHING ACTIVITIES',
        lMwanafunzi: t('mwanafunzi')        || 'LEARNING ACTIVITIES',
        lAngalia:    t('angalia')           || 'ASSESSMENT CRITERIA',
        lMwanzo:     t('mwanzo')            || 'INTRODUCTION',
        lMpya:       t('mpya')              || 'COMPETENCE DEVELOPMENT',
        lKuimarisha: t('kuimarisha')        || 'DESIGN',
        lTafakari:   t('tafakari')          || 'REALIZATION',
        introCont:   t('introCont'),
        newKnow:     t('newKnow'),
        reinCont:    t('reinCont'),
        refleCont:   t('refleCont'),
        intro1:      t('intro1'),
        intro2:      t('intro2'),
        intro3:      t('intro3'),
        new1:        t('new1'),
        new2:        t('new2'),
        new3:        t('new3'),
        rein1:       t('rein1'),
        rein2:       t('rein2'),
        rein3:       t('rein3'),
        reflect1:    t('reflect1'),
        reflect2:    t('reflect2'),
        reflect3:    t('reflect3'),
        lMaoni:      t('maoni')             || 'REMARKS',
        remarkComm:  t('remarkComm'),
    };

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const PW = 210, PH = 297;
    const ML = 8, MR = 8, MT = 4, MB = 8;
    const CW = PW - ML - MR;
    const BLACK = [0,0,0], WHITE = [255,255,255];

    let y = MT;

    const base = {
        fontSize:  8.5,
        font:      'helvetica',
        textColor: BLACK,
        fillColor: WHITE,
        lineColor: BLACK,
        lineWidth: 0.5,
    };

    doc.setFont('helvetica','bold');
    doc.setFontSize(11.5);
    doc.setTextColor(...BLACK);
    doc.text(d.title.toUpperCase(), PW/2, y+5, { align:'center' });
    y += 11;

    const dCW = [28, 69, 34, CW-28-69-34];
    doc.autoTable({
        startY: y,
        margin: { left:ML, right:MR },
        tableWidth: CW,
        theme: 'plain',
        pageBreak: 'avoid',
        rowPageBreak: 'avoid',
        styles:{ ...base, cellPadding:{ top:0.8, bottom:1, left:1, right:1 }, lineWidth:0 },
        columnStyles:{
            0:{ fontStyle:'bold', cellWidth:dCW[0], valign:'bottom' },
            1:{ cellWidth:dCW[1], valign:'bottom' },
            2:{ fontStyle:'bold', cellWidth:dCW[2], valign:'bottom' },
            3:{ cellWidth:dCW[3], valign:'bottom' },
        },
        body:[
            [ lbl(d.lShule),  (d.school  ||'').toUpperCase(), lbl(d.lTeacher), (d.teacher||'').toUpperCase() ],
            [ lbl(d.lClass),  ((d.classVal+' '+d.stream).trim()).toUpperCase(), lbl(d.lSubject), (d.subject||'').toUpperCase() ],
            [ lbl(d.lTime),   (d.time    ||'').toUpperCase(), lbl(d.lDate),    (d.date   ||'').toUpperCase() ],
        ],
        didDrawCell(data) {
            if (data.section==='body' && (data.column.index===1||data.column.index===3)) {
                doc.setDrawColor(...BLACK); doc.setLineWidth(0.5); doc.setLineDashPattern([],0);
                doc.line(data.cell.x, data.cell.y+data.cell.height-0.4,
                         data.cell.x+data.cell.width, data.cell.y+data.cell.height-0.4);
            }
        },
    });
    y = doc.lastAutoTable.finalY + 3;

    doc.autoTable({
        startY:y,
        margin:{ left:ML, right:MR },
        tableWidth:CW,
        theme:'grid',
        pageBreak: 'avoid',
        rowPageBreak: 'avoid',
        styles:{ ...base, cellPadding:{ top:1, bottom:1, left:1, right:1 }, halign:'center', valign:'middle', fontStyle:'bold' },
        head:[
            [{ content:d.lIdadi.toUpperCase(), colSpan:6, styles:{ ...base, fontStyle:'bold', halign:'center', fillColor:WHITE } }],
            [
                { content:d.lSajiliwa.toUpperCase(), colSpan:3, styles:{ ...base, fontStyle:'bold', fillColor:WHITE } },
                { content:d.lFika.toUpperCase(),     colSpan:3, styles:{ ...base, fontStyle:'bold', fillColor:WHITE } },
            ],
            [
                { content:d.lGirls.toUpperCase(),  styles:{ ...base, fillColor:WHITE } },
                { content:d.lBoys.toUpperCase(),   styles:{ ...base, fillColor:WHITE } },
                { content:d.lTotal.toUpperCase(),  styles:{ ...base, fillColor:WHITE } },
                { content:d.lGirls1.toUpperCase(), styles:{ ...base, fillColor:WHITE } },
                { content:d.lBoys1.toUpperCase(),  styles:{ ...base, fillColor:WHITE } },
                { content:d.lTotal1.toUpperCase(), styles:{ ...base, fillColor:WHITE } },
            ],
        ],
        body:[[
            { content:d.flReg  ||'', styles:{ ...base, fontStyle:'normal' } },
            { content:d.mlReg  ||'', styles:{ ...base, fontStyle:'normal' } },
            { content:d.stRegt ||'', styles:{ ...base, fontStyle:'normal' } },
            { content:d.flPr   ||'', styles:{ ...base, fontStyle:'normal' } },
            { content:d.mlPr   ||'', styles:{ ...base, fontStyle:'normal' } },
            { content:d.stPrt  ||'', styles:{ ...base, fontStyle:'normal' } },
        ]],
    });
    y = doc.lastAutoTable.finalY + 3;

    const compLblW = 50;
    doc.autoTable({
        startY:y,
        margin:{ left:ML, right:MR },
        tableWidth:CW,
        theme:'plain',
        pageBreak: 'avoid',
        rowPageBreak: 'avoid',
        styles:{ ...base, cellPadding:{ top:0.8, bottom:1, left:1, right:1 }, lineWidth:0 },
        columnStyles:{
            0:{ fontStyle:'bold', cellWidth:compLblW, valign:'bottom' },
            1:{ cellWidth:CW-compLblW, valign:'bottom', fontSize:9.0 },
        },
        body:[
            [ lbl(d.lUjuzi),     d.sylbsMnObj ],
            [ lbl(d.lLengoKuu),  d.sylbsCmp   ],
            [ lbl(d.lMadaNdogo), d.sylbsSbtp  ],
            [ lbl(d.lMahususi),  d.sylbsSpobj ],
            [ lbl(d.lNukuu),     d.sylbsMts   ],
            [ lbl(d.lRejea),     d.sylbsRfrs  ],
        ],
        didDrawCell(data) {
            if (data.section==='body' && data.column.index===1) {
                doc.setDrawColor(...BLACK); doc.setLineWidth(0.5); doc.setLineDashPattern([],0);
                doc.line(data.cell.x, data.cell.y+data.cell.height-0.4,
                         data.cell.x+data.cell.width, data.cell.y+data.cell.height-0.4);
            }
        },
    });
    y = doc.lastAutoTable.finalY + 3;

    doc.setFont('helvetica','bold');
    doc.setFontSize(9);
    doc.setTextColor(...BLACK);
    doc.text(d.lKichwa.toUpperCase(), PW/2, y+4, { align:'center' });
    y += 6;

    const REMARKS_FS      = 9.0;
    const REMARKS_LINE_H  = 4.5;
    const REMARKS_VPAD    = 1.5;
    const REMARKS_LABEL_W = 22;
    const remarkTextW     = CW - REMARKS_LABEL_W - 3;

    doc.setFontSize(REMARKS_FS);
    const remarkLines = doc.splitTextToSize(d.remarkComm || '', remarkTextW);
    const remarkRowH  = Math.max(10, REMARKS_VPAD * 2 + remarkLines.length * REMARKS_LINE_H);
    const REMARKS_RESERVE = remarkRowH + 2;

    const availH = (PH - MB - REMARKS_RESERVE) - y;

    
    const HDR_ROW_H = 8;
    const ptPerMm   = 2.835;
    const vPadFixed = 1.4;
    const hPadFixed = 1.4;

    const pCW = [28, 14, 52, 52, CW - 28 - 14 - 52 - 52];

 function formatListBreaks(text) {
        if (!text) return text;
        return text
            .replace(/\s*\(([a-z])\)\s*/g, (match, letter, offset) => {
                return (offset === 0 ? '' : '\n') + `(${letter}) `;
            })
            .trim();
    }

    const stageRows = [
        [ (d.lMwanzo     ||'').toUpperCase(), d.introCont, formatListBreaks(d.intro1),   formatListBreaks(d.intro2),   formatListBreaks(d.intro3)   ],
        [ (d.lMpya       ||'').toUpperCase(), d.newKnow,   formatListBreaks(d.new1),     formatListBreaks(d.new2),     formatListBreaks(d.new3)     ],
        [ (d.lKuimarisha ||'').toUpperCase(), d.reinCont,  formatListBreaks(d.rein1),    formatListBreaks(d.rein2),    formatListBreaks(d.rein3)    ],
        [ (d.lTafakari   ||'').toUpperCase(), d.refleCont, formatListBreaks(d.reflect1), formatListBreaks(d.reflect2), formatListBreaks(d.reflect3) ],
    ];

    const fontScale = [9.0, 8.5, 8.25, 7.5, 7.25, 7.0];

    
    function measureRowHeights(fontSizePt) {
        doc.setFontSize(fontSizePt);
        const lineH = (fontSizePt / ptPerMm) * 1.15 + 0.5;
        return stageRows.map(row => {
            let maxLines = 1;
            row.forEach((cell, ci) => {
                const colW = pCW[ci] - hPadFixed * 2;
                const lines = doc.splitTextToSize(cell || '', colW).length;
                if (lines > maxLines) maxLines = lines;
            });
            return Math.max(6, maxLines * lineH + vPadFixed * 2);
        });
    }

    
    let chosenFont = fontScale[fontScale.length - 1];
    let rowHeights;
    for (const fs of fontScale) {
        const measured = measureRowHeights(fs);
        const total = HDR_ROW_H + measured.reduce((a, b) => a + b, 0);
        if (total <= availH) {
            chosenFont = fs;
            const leftover = availH - total;
            const bonus = leftover > 0 ? leftover / measured.length : 0;
            rowHeights = measured.map(h => h + bonus);
            break;
        }
        rowHeights = measured;
    }

    const globalFont = chosenFont;

    doc.autoTable({
        startY:       y,
        margin:       { left: ML, right: MR },
        tableWidth:   CW,
        theme:        'grid',
        pageBreak:    'avoid',
        rowPageBreak: 'avoid',
        styles: {
            ...base,
            fontSize:    8.5,
            cellPadding: { top: vPadFixed, bottom: vPadFixed, left: hPadFixed, right: hPadFixed },
            valign:      'middle',
            overflow:    'linebreak',
            lineWidth:   0.5,
        },
        headStyles: {
            ...base,
            fontSize:    8.5,
            fontStyle:   'bold',
            halign:      'center',
            valign:      'middle',
            fillColor:   WHITE,
            lineWidth:   0.5,
            cellPadding: { top: vPadFixed, bottom: vPadFixed, left: hPadFixed, right: hPadFixed },
        },
        columnStyles: {
            0: { cellWidth: pCW[0], fontStyle: 'bold', halign: 'left',   valign: 'middle' },
            1: { cellWidth: pCW[1], halign:    'center', valign: 'middle' },
            2: { cellWidth: pCW[2] },
            3: { cellWidth: pCW[3] },
            4: { cellWidth: pCW[4] },
        },
        head: [[
            lbl(d.lHatua).replace(' :',''),
            d.lMudaDakika.toUpperCase(),
            d.lMwalimu.toUpperCase(),
            d.lMwanafunzi.toUpperCase(),
            d.lAngalia.toUpperCase(),
        ]],
        body: stageRows,
        didParseCell(data) {
            if (data.section === 'body') {
                data.cell.styles.minCellHeight = rowHeights[data.row.index];
                data.cell.styles.fontSize      = globalFont;
            }
        },
    });

    const stageBottom = doc.lastAutoTable.finalY;
    const remarksBoxY = stageBottom + 1;

    // Remarks label
    doc.setFont('helvetica','bold');
    doc.setFontSize(REMARKS_FS);
    doc.setTextColor(...BLACK);
    doc.text(lbl(d.lMaoni), ML + 1.5, remarksBoxY + REMARKS_VPAD + REMARKS_LINE_H - 1);

    // Remarks content
    doc.setFont('helvetica','normal');
    doc.setFontSize(REMARKS_FS);
    remarkLines.forEach((line, i) => {
        doc.text(line, ML + REMARKS_LABEL_W + 2, remarksBoxY + REMARKS_VPAD + REMARKS_LINE_H - 1 + (i * REMARKS_LINE_H));
    });

    doc.save(`${filename}.pdf`);
    hidePdfLoader();
    markTrackerRecordDownloaded();
    if (typeof onSuccess === 'function') onSuccess();
}

function showDocumentNameModal(defaultName, callback) {
    const existingModal = document.querySelector('.document-name-modal-overlay');
    if (existingModal) existingModal.remove();

    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'document-name-modal-overlay';
    modalOverlay.innerHTML = `
        <div class="dnm-modal">
            <div class="dnm-header">
                <div class="dnm-header-left">
                    <i class="bi bi-pencil-fill dnm-header-icon"></i>
                    <span class="dnm-title">Name Your Lesson Plan</span>
                </div>
                <button class="dnm-close-btn" onclick="closeDocumentNameModal()" title="Cancel">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>

            <div class="dnm-body">
                <div class="dnm-info">
                    <i class="bi bi-info-circle"></i> This name will be used as the file name when saving your PDF. Spaces will become underscores.
                </div>

                <label class="dnm-label" for="documentNameInput">Lesson plan title</label>
                <input
                    type="text"
                    id="documentNameInput"
                    class="document-name-input"
                    value="${defaultName}"
                    placeholder="e.g. English Reading Activity Class 4"
                    autocomplete="off"
                >
            </div>

            <div class="dnm-footer">
                <button class="dnm-btn dnm-cancel" onclick="closeDocumentNameModal()">Cancel</button>
                <button class="dnm-btn dnm-confirm" onclick="confirmDocumentName()">
                    <i class="bi bi-download"></i> Save &amp; Download
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modalOverlay);
    addDocumentNameModalStyles();

    setTimeout(() => {
        const input = document.getElementById('documentNameInput');
        if (input) { input.focus(); input.select(); }
        modalOverlay.querySelector('.dnm-modal').classList.add('dnm-modal-show');
    }, 30);

    window.documentNameCallback = callback;

    document.getElementById('documentNameInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') confirmDocumentName();
    });
    document.addEventListener('keydown', function escHandler(e) {
        if (e.key === 'Escape') {
            closeDocumentNameModal();
            document.removeEventListener('keydown', escHandler);
        }
    });
}
function confirmDocumentName() {
    const input = document.getElementById('documentNameInput');
    const documentName = input.value || input.placeholder;
    if (window.documentNameCallback) {
        window.documentNameCallback(documentName);
        window.documentNameCallback = null;
    }
    closeDocumentNameModal();
}
function closeDocumentNameModal() {
    const modal = document.querySelector('.document-name-modal-overlay');
    if (modal) {
        const inner = modal.querySelector('.dnm-modal');
        if (inner) inner.classList.add('dnm-modal-hide');
        setTimeout(() => modal.remove(), 350);
    }
    window.documentNameCallback = null;
}
function addDocumentNameModalStyles() {
    if (document.querySelector('#documentNameModalStyles')) return;
    const style = document.createElement('style');
    style.id = 'documentNameModalStyles';
    style.textContent = `
        @import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');

        .document-name-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.55);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            z-index: 10050;
        }
        .dnm-modal {
            background: var(--surface, #fff);
            border-radius: 0;
            width: 100%;
            max-width: 520px;
            max-height: 90vh;
            overflow-y: auto;
            font-family: var(--font, Arial, sans-serif);
            opacity: 0;
            transition: opacity .15s ease;
        }
        .dnm-modal.dnm-modal-show { opacity: 1; }
        .dnm-modal.dnm-modal-hide { opacity: 0; }

        .dnm-header {
            padding: 14px 16px;
            border-bottom: 1px solid var(--border, #e0e0e0);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .dnm-header-left { display: flex; align-items: center; gap: 8px; }
        .dnm-header-icon { color: var(--accent, #1a73e8); font-size: 1.1rem; }
        .dnm-title { font-weight: 700; font-size: .88rem; color: var(--text, #222); }
        .dnm-close-btn {
            background: none;
            border: none;
            font-size: 1.2rem;
            cursor: pointer;
            color: var(--text3, #999);
            line-height: 1;
        }

        .dnm-body { padding: 14px 16px; }
        .dnm-info {
            background: var(--surface2, #f5f5f5);
            border-left: 3px solid var(--accent, #1a73e8);
            padding: 8px 10px;
            font-size: .74rem;
            color: var(--text2, #555);
            margin-bottom: 14px;
            line-height: 1.5;
        }
        .dnm-label {
            font-size: .68rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: .4px;
            color: var(--text2, #666);
            display: block;
            margin-bottom: 3px;
        }
        .document-name-input {
            width: 100%;
            box-sizing: border-box;
            padding: 7px 9px;
            border: 1px solid var(--border2, #ccc);
            border-radius: 0;
            font-size: .8rem;
            font-family: var(--font, Arial, sans-serif);
            background: var(--surface, #fff);
            color: var(--text, #222);
            outline: none;
        }
        .document-name-input:focus { border-color: var(--accent, #1a73e8); }

        .dnm-footer {
            padding: 10px 16px 14px;
            display: flex;
            gap: 8px;
            justify-content: flex-end;
            border-top: 1px solid var(--border, #e0e0e0);
        }
        .dnm-btn {
            font-size: .78rem;
            font-weight: 700;
            cursor: pointer;
            font-family: var(--font, Arial, sans-serif);
            border-radius: 0;
        }
        .dnm-cancel {
            padding: 8px 18px;
            background: none;
            border: 1px solid var(--border2, #ccc);
            color: var(--text, #222);
        }
        .dnm-confirm {
            padding: 8px 22px;
            background: var(--accent, #1a73e8);
            color: #fff;
            border: none;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        @media (max-width: 480px) {
            .dnm-footer { flex-direction: column-reverse; }
            .dnm-btn { width: 100%; justify-content: center; }
        }
    `;
    document.head.appendChild(style);
}
function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getCurrentSavedPlan() {
    try {
        const stored = localStorage.getItem('currentLessonPlan');
        if (stored) {
            return JSON.parse(stored);
        }
        const formStored = localStorage.getItem('lessonPlanFormData');
        if (formStored) {
            const parsed = JSON.parse(formStored);
            return {
                name: generateLessonName(parsed.formData || parsed) || 'Saved Lesson Plan',
                data: parsed.formData || parsed,
                timestamp: parsed.timestamp || new Date().toISOString(),
                autoSaved: true
            };
        }
        return null;
    } catch (error) {
        return null;
    }
}

function saveCurrentPlan(formData, isAutoSave = false) {
    try {
        const planData = {
            name: generateLessonName(formData) || 'Untitled Lesson Plan',
            data: formData,
            timestamp: new Date().toISOString(),
            autoSaved: isAutoSave,
            id: generateUniqueId()
        };
        localStorage.setItem('currentLessonPlan', JSON.stringify(planData));
        return true;
    } catch (error) {
        if (error.name === 'QuotaExceededError') {
            showLessonNotification("Storage is full! Cannot save lesson plan.", "warning");
        }
        return false;
    }
}

function clearCurrentSavedPlan() {
    try {
        localStorage.removeItem('currentLessonPlan');
        localStorage.removeItem('lessonPlanFormData');
    } catch (error) {
    }
}
function setupAutoSaveSystem() {
    let autoSaveTimeout;
    const watchFields = ['subject', 'specificLesson', 'date', 'classes', 'teacherName', 'school'];
    watchFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', function() {
                clearTimeout(autoSaveTimeout);
                autoSaveTimeout = setTimeout(() => {
                    performAutoSave();
                }, 2000);
            });
        }
    });
    if (typeof updateContent === 'function') {
        const originalUpdateContent = updateContent;
        window.updateContent = function() {
            originalUpdateContent.apply(this, arguments);
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                performAutoSave();
            }, 3000);
        };
    }
}
function performAutoSave() {
    try {
        if (!hasMinimumRequiredFields()) {
            return;
        }
        const formData = getCurrentFormData();
        const lessonName = generateLessonName(formData);
        if (!lessonName) {
            return;
        }
        const saved = saveCurrentPlan(formData, true);
        if (saved) {
            // Auto-save is silent — no notification needed
        } else {
            showLessonNotification("Auto-save failed", "warning");
        }
    } catch (error) {
        showLessonNotification("Auto-save failed", "error");
    }
}
function hasMinimumRequiredFields() {
    const requiredFields = ['subject', 'specificLesson'];
    for (let fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field || !field.value.trim()) {
            return false;
        }
    }
    return true;
}
function getCurrentFormData() {
    const form = document.getElementById('lessonPlanForm');
    const formData = {};
    if (!form) return formData;
    try {
        const elements = form.querySelectorAll('input, select, textarea');
        elements.forEach(element => {
            if (element.id || element.name) {
                const key = element.id || element.name;
                formData[key] = element.value || '';
            }
        });
    } catch (error) {
    }
    return formData;
}
function generateLessonName(formData) {
    try {
        const subject = (formData.subject || '').trim();
        const specificLesson = (formData.specificLesson || '').trim();
        const date = formData.date || new Date().toISOString().split('T')[0];
        if (!subject || !specificLesson) {
            return null;
        }
        return `${subject} - ${specificLesson} (${date})`;
    } catch (error) {
        return null;
    }
}
function loadDataIntoForm(data) {
    try {
        const form = document.getElementById('lessonPlanForm');
        if (!form || !data) return;
        Object.keys(data).forEach(key => {
            const element = document.getElementById(key) || form.querySelector(`[name="${key}"]`);
            if (element && data[key] !== undefined) {
                element.value = data[key];
                element.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    } catch (error) {
    }
}
function loadDataIntoFormSilently(data) {
    try {
        const form = document.getElementById('lessonPlanForm');
        if (!form || !data) return;
        Object.keys(data).forEach(key => {
            const element = document.getElementById(key) || form.querySelector(`[name="${key}"]`);
            if (element && data[key] !== undefined) {
                element.value = data[key];
            }
        });
    } catch (error) {
    }
}
function manualSaveLessonPlan() {
    if (!hasMinimumRequiredFields()) {
        return false;
    }
    const formData = getCurrentFormData();
    return saveCurrentPlan(formData, false);
}
function showLessonForm() {
    try {
        const form = document.getElementById('lessonPlanForm');
        if (form) {
            form.style.display = 'block';
        }
        const formContainers = document.querySelectorAll('.form-section, .input-group, .form-container, .lesson-form');
        formContainers.forEach(container => {
            container.style.display = 'block';
        });
    } catch (error) {
    }
}
function hideLessonForm() {
    try {
        const form = document.getElementById('lessonPlanForm');
        if (form) {
            form.style.display = 'none';
        }
        const formContainers = document.querySelectorAll('.form-section, .input-group, .form-container, .lesson-form');
        formContainers.forEach(container => {
            container.style.display = 'none';
        });
    } catch (error) {
    }
}
function showLessonTemplateWithDownload() {
    try {
        const lessonTemp = document.getElementById('lessonTemp');
        if (lessonTemp) {
            lessonTemp.style.display = 'block';
            lessonTemp.style.visibility = 'visible';
        }
        const lessonContent = document.querySelectorAll('.lesson-content, .lesson-template');
        lessonContent.forEach(content => {
            content.style.display = 'block';
            content.style.visibility = 'visible';
        });
        let downloadBtn = document.getElementById('downloadPdfBtn');
        if (!downloadBtn) {
            addDownloadButton();
        } else {
            downloadBtn.style.display = 'block';
        }
    } catch (error) {
    }
}
function hideLessonTemplate() {
    try {
        const lessonTemp = document.getElementById('lessonTemp');
        if (lessonTemp) {
            lessonTemp.style.display = 'none';
        }
        const lessonContent = document.querySelectorAll('.lesson-content, .lesson-template');
        lessonContent.forEach(content => {
            content.style.display = 'none';
        });
    } catch (error) {
    }
}
function addDownloadButton() {
    try {
        const container = document.querySelector('.container');
        const existingBtnContainer = document.querySelector('.button-container');
        if (existingBtnContainer) {
            const downloadBtn = document.createElement('button');
            downloadBtn.id = 'downloadPdfBtn';
            downloadBtn.className = 'action-button primary-btn';
            downloadBtn.innerHTML = '<i class="bi bi-download"></i> Download PDF';
            downloadBtn.onclick = downloadDocument;
            existingBtnContainer.appendChild(downloadBtn);
        } else {
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'button-container';
            buttonContainer.innerHTML = `
                <button id="downloadPdfBtn" class="action-button primary-btn" onclick="downloadDocument()">
                    <i class="bi bi-download"></i> Download PDF
                </button>
            `;
            const lessonTemp = document.getElementById('lessonTemp');
            if (lessonTemp) {
                lessonTemp.insertAdjacentElement('afterend', buttonContainer);
            } else if (container) {
                container.appendChild(buttonContainer);
            }
        }
    } catch (error) {
    }
}
function showEditingBanner(lessonName) {
    try {
        let banner = document.querySelector('.editing-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.className = 'editing-banner';
            const form = document.getElementById('lessonPlanForm');
            if (form) {
                form.insertBefore(banner, form.firstChild);
            }
        }
        banner.innerHTML = `
            <div class="banner-content">
                <span><i class="bi bi-pencil-square"></i> Currently editing: <strong>${lessonName}</strong></span>
                <button onclick="hideEditingBanner()" class="banner-close">
                    <i class="bi bi-x"></i>
                </button>
            </div>
        `;
        banner.style.display = 'block';
    } catch (error) {
    }
}
function hideEditingBanner() {
    const banner = document.querySelector('.editing-banner');
    if (banner) {
        banner.style.display = 'none';
    }
}

function _clearAllSavedLessonData() {
    try {
        clearCurrentSavedPlan();
        if (window.lessonPlanFormInstance) window.lessonPlanFormInstance.clearSavedData();
        localStorage.removeItem('lessonPlanFormData');
        localStorage.removeItem('currentLessonPlan');
    } catch (e) {}
}
function createNewLessonPlan() {
    try {
        const existingPlan = getCurrentSavedPlan();
        if (existingPlan) {
            const existingName = existingPlan.name || 'mpango wako wa somo';
            showConfirmationModal({
                title: '<i class="bi bi-exclamation-triangle-fill"></i> Anza Mpango Mpya wa Somo?',
                message: `Una mpango wa somo uliohifadhiwa:\n"${existingName}"\n\nKuunda mpango mpya wa somo kutafuta data hii KABISA na utapelekwa Hatua ya 1 kuanza upya.\n\nHatua hii haiwezi kutendwa tena. Je, una uhakika?`,
                confirmText: "Ndio, Futa & Anza Upya",
                confirmClass: "modal-btn-danger",
                onConfirm: () => {
                    _clearAllSavedLessonData();
                    location.reload();
                }
            });
        } else {
            _clearAllSavedLessonData();
            location.reload();
        }
    } catch (error) {
        showLessonNotification("Hitilafu wakati wa kuanza mpango mpya", "error");
    }
}
function showConfirmationModal({ title, message, confirmText, confirmClass, onConfirm, onCancel }) {
    const existingModal = document.getElementById('confirmationModal');
    if (existingModal) existingModal.remove();

    const iconMap = {
        'modal-btn-danger':    { icon: 'bi-exclamation-triangle-fill', color: '#e4405f', bg: '#fdeaee' },
        'modal-btn-primary':   { icon: 'bi-question-circle-fill',      color: 'var(--accent, #1a73e8)', bg: '#e7f0fd' },
        'modal-btn-warning':   { icon: 'bi-exclamation-circle-fill',   color: '#f7b928', bg: '#fef8e7' }
    };
    const style = iconMap[confirmClass] || iconMap['modal-btn-primary'];
    style.btn = style.color;

    const modalHTML = `
        <div id="confirmationModal" class="cfm-overlay">
            <div class="cfm-modal">
                <div class="cfm-header">
                    <div class="cfm-header-left">
                        <i class="bi ${style.icon}" style="color:${style.color};font-size:1.1rem;"></i>
                        <span class="cfm-title">${title}</span>
                    </div>
                    <button class="cfm-close-btn" onclick="closeConfirmationModal()" title="Close">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
                <div class="cfm-body">
                    <p>${message.replace(/\n/g, '<br>')}</p>
                </div>
                <div class="cfm-footer">
                    <button class="cfm-btn cfm-cancel" onclick="closeConfirmationModal()">Cancel</button>
                    <button class="cfm-btn cfm-confirm ${confirmClass}" onclick="handleConfirmation()" style="background:${style.btn}">
                        ${confirmText}
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    window.currentConfirmation = { onConfirm, onCancel };
    document.body.style.overflow = 'hidden';
}
function handleConfirmation() {
    if (window.currentConfirmation && window.currentConfirmation.onConfirm) {
        window.currentConfirmation.onConfirm();
    }
    closeConfirmationModal();
}
function closeConfirmationModal() {
    const modal = document.getElementById('confirmationModal');
    if (modal) {
        modal.remove();
    }
    if (window.currentConfirmation && window.currentConfirmation.onCancel) {
        window.currentConfirmation.onCancel();
    }
    window.currentConfirmation = null;
    document.body.style.overflow = 'auto';
}
function showDownloadSuccessToast(fileName) {
    const existing = document.getElementById('dlSuccessToast');
    if (existing) existing.remove();
    if (window._dlToastTimer) clearInterval(window._dlToastTimer);

    const DURATION = 20;
    addDownloadToastStyles();

    const toast = document.createElement('div');
    toast.id = 'dlSuccessToast';
    toast.innerHTML = `
        <div class="dst-scan-line"></div>
        <div class="dst-border-anim"></div>

        <div class="dst-particles" aria-hidden="true">
            <span class="dst-p p1"></span><span class="dst-p p2"></span>
            <span class="dst-p p3"></span><span class="dst-p p4"></span>
            <span class="dst-p p5"></span><span class="dst-p p6"></span>
            <span class="dst-p p7"></span><span class="dst-p p8"></span>
            <span class="dst-p p9"></span><span class="dst-p p10"></span>
            <span class="dst-p p11"></span><span class="dst-p p12"></span>
        </div>

        <div class="dst-body">

            <div class="dst-left-col">
                <div class="dst-icon-stage">
                    <div class="dst-ring r1"></div>
                    <div class="dst-ring r2"></div>
                    <div class="dst-ring r3"></div>
                    <svg class="dst-progress-ring" viewBox="0 0 96 96">
                        <circle class="dst-ring-bg"   cx="48" cy="48" r="42"/>
                        <circle class="dst-ring-fill" cx="48" cy="48" r="42" id="dlRingFill"/>
                    </svg>
                    <div class="dst-icon-box">
                        <div class="dst-file-anim">
                            <i class="bi bi-file-earmark-pdf-fill dst-pdf-icon"></i>
                            <div class="dst-dl-arrow">
                                <i class="bi bi-arrow-down-circle-fill"></i>
                            </div>
                        </div>
                        <div class="dst-check-flash">
                            <i class="bi bi-check-lg"></i>
                        </div>
                    </div>
                    <div class="dst-sparks" aria-hidden="true">
                        <span class="dst-sk sk1"><i class="bi bi-star-fill"></i></span>
                        <span class="dst-sk sk2"><i class="bi bi-stars"></i></span>
                        <span class="dst-sk sk3"><i class="bi bi-star-fill"></i></span>
                        <span class="dst-sk sk4"><i class="bi bi-stars"></i></span>
                        <span class="dst-sk sk5"><i class="bi bi-star-fill"></i></span>
                        <span class="dst-sk sk6"><i class="bi bi-stars"></i></span>
                    </div>
                </div>
                <div class="dst-count-circle">
                    <span id="dlCountNum">${DURATION}</span>
                    <small>sec</small>
                </div>
            </div>

            <div class="dst-text">
                <div class="dst-badge"><i class="bi bi-shield-check"></i> Saved Successfully</div>
                <div class="dst-title">PDF Downloaded!</div>
                <div class="dst-filename">
                    <i class="bi bi-file-earmark-pdf-fill"></i>
                    <span>${fileName || 'Lesson_Plan'}.pdf</span>
                </div>
                <div class="dst-msg">Your lesson plan has landed in your <strong>Downloads folder</strong>. Open it to confirm everything looks perfect before sharing.</div>
                <div class="dst-wave-row" aria-hidden="true">
                    <span class="dst-wave-bar wb1"></span>
                    <span class="dst-wave-bar wb2"></span>
                    <span class="dst-wave-bar wb3"></span>
                    <span class="dst-wave-bar wb4"></span>
                    <span class="dst-wave-bar wb5"></span>
                    <span class="dst-wave-bar wb6"></span>
                    <span class="dst-wave-bar wb7"></span>
                    <span class="dst-wave-bar wb8"></span>
                    <span class="dst-wave-bar wb9"></span>
                    <span class="dst-wave-bar wb10"></span>
                    <span class="dst-wave-bar wb11"></span>
                    <span class="dst-wave-bar wb12"></span>
                </div>
                <div class="dst-progress-wrap">
                    <div class="dst-countdown-bar-wrap">
                        <div class="dst-countdown-bar" id="dlCountBar"></div>
                        <div class="dst-countdown-shine"></div>
                    </div>
                    <span class="dst-progress-label">Auto-closing</span>
                </div>
            </div>

            <button class="dst-close" id="dlToastClose" title="Dismiss now">
                <i class="bi bi-x-lg"></i>
            </button>
        </div>
    `;
    document.body.appendChild(toast);

    const ring     = document.getElementById('dlRingFill');
    const bar      = document.getElementById('dlCountBar');
    const num      = document.getElementById('dlCountNum');
    const closeBtn = document.getElementById('dlToastClose');

    const circumference = 2 * Math.PI * 42;
    ring.style.strokeDasharray  = circumference;
    ring.style.strokeDashoffset = circumference;

    let elapsed = 0;
    const tick  = 100;
    const steps = (DURATION * 1000) / tick;

    window._dlToastTimer = setInterval(() => {
        elapsed++;
        const progress = elapsed / steps;
        ring.style.strokeDashoffset = circumference * (1 - progress);
        bar.style.width = (progress * 100) + '%';
        const remaining = Math.ceil(DURATION - (elapsed * tick / 1000));
        num.textContent = remaining;
        if (elapsed >= steps) {
            clearInterval(window._dlToastTimer);
            toast.classList.add('dst-hide');
            setTimeout(() => toast.remove(), 500);
        }
    }, tick);

    function dismiss() {
        clearInterval(window._dlToastTimer);
        toast.classList.add('dst-hide');
        setTimeout(() => toast.remove(), 500);
    }
    closeBtn.addEventListener('click', dismiss);

    requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('dst-show')));
}

function addDownloadToastStyles() {
    if (document.querySelector('#dlToastStyles')) return;
    const s = document.createElement('style');
    s.id = 'dlToastStyles';
    s.textContent = `
        @import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');

        /* ── Toast wrapper ── */
        #dlSuccessToast {
            position: fixed;
            bottom: 30px;
            right: 30px;
            z-index: 99998;
            width: 420px;
            max-width: calc(100vw - 32px);
            opacity: 0;
            transform: translateY(50px) scale(0.92);
            transition: opacity 0.5s cubic-bezier(0.22,1,0.36,1),
                        transform 0.5s cubic-bezier(0.22,1,0.36,1);
            pointer-events: none;
            filter: drop-shadow(0 16px 40px rgba(0,0,0,0.55));
        }
        #dlSuccessToast.dst-show {
            opacity: 1;
            transform: translateY(0) scale(1);
            pointer-events: auto;
        }
        #dlSuccessToast.dst-hide {
            opacity: 0;
            transform: translateY(30px) scale(0.94);
            transition: opacity 0.45s ease, transform 0.45s ease;
        }

        /* Static accent border */
        .dst-border-anim {
            position: absolute;
            inset: 0;
            z-index: 0;
            overflow: hidden;
        }
        .dst-border-anim::before {
            content: '';
            position: absolute;
            inset: -3px;
            background: #1877f2;
        }
        .dst-border-anim::after {
            content: '';
            position: absolute;
            inset: 3px;
            background: #0d1b2a;
        }

        .dst-scan-line { display: none; }

        /* ── Particles hidden ── */
        .dst-particles { display: none; }

        /* ── Ambient glow removed ── */
        .dst-body::after { display: none; }

        /* ── Body ── */
        .dst-body {
            position: relative;
            z-index: 2;
            background: #0d1b2a;
            display: flex;
            align-items: flex-start;
            gap: 16px;
            padding: 22px 18px 18px;
            overflow: hidden;
        }

        /* ── Left column ── */
        .dst-left-col {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            flex-shrink: 0;
        }

        /* ── Icon stage ── */
        .dst-icon-stage {
            position: relative;
            width: 96px;
            height: 96px;
        }

        /* Rings removed */
        .dst-ring { display: none; }

        /* Progress ring SVG */
        .dst-progress-ring {
            position: absolute;
            inset: 0;
            width: 96px;
            height: 96px;
            transform: rotate(-90deg);
        }
        .dst-ring-bg {
            fill: none;
            stroke: rgba(255,255,255,0.07);
            stroke-width: 5;
        }
        .dst-ring-fill {
            fill: none;
            stroke: url(#dlRingGrad);
            stroke-width: 5;
            stroke-linecap: butt;
            transition: stroke-dashoffset 0.12s linear;
            filter: drop-shadow(0 0 4px #42b72a);
        }

        /* Icon box centre */
        .dst-icon-box {
            position: absolute;
            inset: 12px;
            background: linear-gradient(135deg, #112240, #1877f2 200%);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
        }
        .dst-icon-box::before {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 50%);
        }

        /* File download animation */
        .dst-file-anim {
            position: absolute;
            display: flex;
            flex-direction: column;
            align-items: center;
            animation: dst-file-dl 0.9s 0.2s cubic-bezier(0.34,1.56,0.64,1) both;
        }
        @keyframes dst-file-dl {
            0%   { transform: translateY(-30px); opacity: 0; }
            60%  { transform: translateY(4px); opacity: 1; }
            100% { transform: translateY(0); opacity: 1; }
        }
        .dst-pdf-icon {
            font-size: 1.5rem;
            color: #fff;
            display: block;
        }
        .dst-dl-arrow {
            font-size: 0.85rem;
            color: #42b72a;
            margin-top: -2px;
        }
        /* Check visible immediately after file animation */
        .dst-check-flash {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.8rem;
            color: #42b72a;
            opacity: 0;
            animation: dst-check-in 0.4s 1.2s ease both;
        }
        @keyframes dst-check-in {
            0%   { opacity: 0; transform: scale(0.5); }
            100% { opacity: 1; transform: scale(1); }
        }

        /* Sparks removed */
        .dst-sparks { display: none; }

        /* Countdown circle under icon */
        .dst-count-circle {
            width: 44px; height: 44px;
            background: rgba(255,255,255,0.06);
            border: 2px solid rgba(255,255,255,0.12);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            line-height: 1;
        }
        .dst-count-circle span {
            font-size: 1.1rem;
            font-weight: 800;
            color: #42b72a;
            font-variant-numeric: tabular-nums;
        }
        .dst-count-circle small {
            font-size: 0.55rem;
            color: rgba(255,255,255,0.4);
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }

        /* ── Text column ── */
        .dst-text {
            flex: 1;
            min-width: 0;
            padding-top: 2px;
        }

        .dst-badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            background: rgba(66,183,42,0.15);
            border: 1px solid rgba(66,183,42,0.4);
            color: #42b72a;
            font-size: 0.7rem;
            font-weight: 700;
            padding: 3px 9px;
            letter-spacing: 0.05em;
            text-transform: uppercase;
            margin-bottom: 7px;
        }
        .dst-title {
            font-size: 1.15rem;
            font-weight: 900;
            color: #fff;
            letter-spacing: -0.3px;
            margin-bottom: 5px;
        }
        .dst-filename {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 0.78rem;
            color: rgba(255,255,255,0.5);
            font-weight: 500;
            margin-bottom: 9px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .dst-filename i { color: #e34c4c; flex-shrink: 0; }
        .dst-msg {
            font-size: 0.82rem;
            color: rgba(255,255,255,0.72);
            line-height: 1.6;
            margin-bottom: 12px;
        }
        .dst-msg strong { color: #fff; font-weight: 700; }

        /* Waveform removed */
        .dst-wave-row { display: none; }

        /* Progress bar — simple fill, no shimmer */
        .dst-countdown-bar {
            height: 100%;
            width: 0%;
            background: #42b72a;
            transition: width 0.12s linear;
        }

        .dst-progress-wrap {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .dst-countdown-bar-wrap {
            flex: 1;
            height: 4px;
            background: rgba(255,255,255,0.1);
            overflow: hidden;
        }
        .dst-progress-label {
            font-size: 0.65rem;
            color: rgba(255,255,255,0.4);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            white-space: nowrap;
        }
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.1);
            color: rgba(255,255,255,0.5);
            cursor: pointer;
            padding: 0;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.8rem;
            flex-shrink: 0;
        }

        /* ── SVG gradient defs injected separately ── */

        /* ── Mobile ── */
        @media (max-width: 768px) {
            #dlSuccessToast { bottom: 16px; right: 16px; width: calc(100vw - 32px); max-width: 100%; }
            .dst-body { padding: 16px 14px 14px; gap: 14px; }
            .dst-icon-stage { width: 84px; height: 84px; }
            .dst-progress-ring { width: 84px; height: 84px; }
            .dst-title { font-size: 1rem; }
            .dst-msg { font-size: 0.82rem; }
            .dst-badge { font-size: 0.65rem; }
        }
        @media (max-width: 480px) {
            #dlSuccessToast { bottom: 10px; right: 10px; width: calc(100vw - 20px); }
            .dst-body { padding: 14px 10px 12px; gap: 10px; }
            .dst-icon-stage { width: 68px; height: 68px; }
            .dst-progress-ring { width: 68px; height: 68px; }
            .dst-pdf-icon { font-size: 1.1rem; }
            .dst-title { font-size: 0.9rem; }
            .dst-msg { font-size: 0.76rem; }
            .dst-badge { display: none; }
            .dst-wave-row { display: none; }
            .dst-particles { display: none; }
            .dst-count-circle { width: 36px; height: 36px; }
            .dst-count-circle span { font-size: 0.9rem; }
        }

        @media (prefers-reduced-motion: reduce) {
            .dst-scan-line,
            .dst-border-anim::before,
            .dst-ring,
            .dst-file-anim,
            .dst-dl-arrow,
            .dst-check-flash,
            .dst-sk,
            .dst-p,
            .dst-wave-bar,
            .dst-countdown-bar,
            .dst-body::after,
            .dst-badge,
            .dst-title,
            .dst-filename,
            .dst-msg,
            .dst-progress-wrap { animation: none; }
            #dlSuccessToast { transition: opacity 0.2s; }
        }
    `;
    document.head.appendChild(s);

    if (!document.getElementById('dlRingGradDefs')) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('id','dlRingGradDefs');
        svg.setAttribute('width','0');
        svg.setAttribute('height','0');
        svg.style.position = 'absolute';
        svg.innerHTML = `<defs>
            <linearGradient id="dlRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%"   stop-color="#42b72a"/>
                <stop offset="50%"  stop-color="#1877f2"/>
                <stop offset="100%" stop-color="#f7b928"/>
            </linearGradient>
        </defs>`;
        document.body.appendChild(svg);
    }
}

const _notifQueue   = [];
let   _notifRunning = false;

function showLessonNotification(message, type = "info", duration = 3500) {
    _notifQueue.push({ message, type, duration });
    if (!_notifRunning) _processNotifQueue();
}

function _processNotifQueue() {
    if (_notifQueue.length === 0) { _notifRunning = false; return; }
    _notifRunning = true;

    const { message, type, duration } = _notifQueue.shift();

    const cfg = {
        success: { icon: 'bi-check-circle-fill',        accent: '#42b72a', bg: '#f0faf0', text: '#1a6b1a', border: '#42b72a' },
        error:   { icon: 'bi-x-circle-fill',            accent: '#e4405f', bg: '#fff0f3', text: '#8b1a2e', border: '#e4405f' },
        warning: { icon: 'bi-exclamation-triangle-fill', accent: '#f7b928', bg: '#fffbf0', text: '#7a5500', border: '#f7b928' },
        info:    { icon: 'bi-info-circle-fill',          accent: '#1877f2', bg: '#f0f5ff', text: '#0d3d8a', border: '#1877f2' }
    };
    const c = cfg[type] || cfg.info;

    // Account for sticky header: leave 70px gap on mobile, 20px on desktop
    const headerGap = window.innerWidth < 768 ? 70 : 20;
    const existing = document.querySelectorAll('.lesson-notification');
    let topOffset = headerGap;
    existing.forEach(n => { topOffset += n.offsetHeight + 6; });

    const n = document.createElement('div');
    n.className = `lesson-notification ln-${type}`;
    n.style.top = topOffset + 'px';
    n.innerHTML = `
        <div class="ln-accent" style="background:${c.accent}"></div>
        <div class="ln-icon" style="color:${c.accent}"><i class="bi ${c.icon}"></i></div>
        <span class="ln-msg">${message}</span>
        <button class="ln-close" title="Dismiss"><i class="bi bi-x-lg"></i></button>
    `;

    document.body.appendChild(n);
    requestAnimationFrame(() => n.classList.add('ln-show'));

    function dismiss() {
        n.classList.add('ln-hide');
        setTimeout(() => {
            n.remove();
            _restack();
            setTimeout(_processNotifQueue, 120);
        }, 280);
    }

    n.querySelector('.ln-close').addEventListener('click', dismiss);

    const timer = setTimeout(dismiss, duration);
    n.addEventListener('click', () => { clearTimeout(timer); dismiss(); }, { once: true });
}

function _restack() {
    const headerGap = window.innerWidth < 768 ? 70 : 20;
    let top = headerGap;
    document.querySelectorAll('.lesson-notification').forEach(n => {
        n.style.transition = 'top 0.25s ease';
        n.style.top = top + 'px';
        top += n.offsetHeight + 6;
    });
}

function getNotificationIcon(type) {
    const icons = {
        success: '<i class="bi bi-check-circle-fill"></i>',
        error:   '<i class="bi bi-x-circle-fill"></i>',
        warning: '<i class="bi bi-exclamation-triangle-fill"></i>',
        info:    '<i class="bi bi-info-circle-fill"></i>'
    };
    return icons[type] || icons.info;
}

function showStepNotification(step, total, stepName) {
    const existing = document.getElementById('stepProgressNotif');
    if (existing) {
        existing.classList.add('spn-hide');
        setTimeout(() => existing.remove(), 250);
    }

    const dots = Array.from({ length: total }, (_, i) =>
        `<span class="spn-dot${i < step ? ' spn-dot-done' : i === step - 1 ? ' spn-dot-active' : ''}"></span>`
    ).join('');

    const n = document.createElement('div');
    n.id = 'stepProgressNotif';
    n.className = 'spn-wrap';
    n.innerHTML = `
        <div class="spn-left">
            <div class="spn-badge">
                <i class="bi bi-arrow-right-circle-fill"></i>
                <span>Step ${step} of ${total}</span>
            </div>
            <div class="spn-name">${stepName}</div>
            <div class="spn-dots">${dots}</div>
        </div>
        <button class="spn-close" title="Dismiss"><i class="bi bi-x-lg"></i></button>
    `;
    document.body.appendChild(n);
    requestAnimationFrame(() => n.classList.add('spn-show'));

    function dismiss() {
        n.classList.add('spn-hide');
        setTimeout(() => n.remove(), 280);
    }

    n.querySelector('.spn-close').addEventListener('click', dismiss);
    setTimeout(dismiss, 4000);
}
function addEssentialStyles() {
    if (document.querySelector('#essentialLessonStyles')) return;
    const style = document.createElement('style');
    style.id = 'essentialLessonStyles';
    style.textContent = `
        @import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');
        
        .folder-modal-overlay {
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex; justify-content: center; align-items: center;
            z-index: 10000;
            animation: fadeIn 0.2s ease-out;
        }

        /* ── Confirmation modal (always on top) ── */
        .cfm-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.55);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            z-index: 10100;
        }
        .cfm-modal {
            background: var(--surface, #fff);
            border-radius: 0;
            width: 100%;
            max-width: 420px;
            max-height: 90vh;
            overflow-y: auto;
            font-family: var(--font, Arial, sans-serif);
        }
        .cfm-header {
            padding: 14px 16px;
            border-bottom: 1px solid var(--border, #e0e0e0);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .cfm-header-left { display: flex; align-items: center; gap: 8px; }
        .cfm-title { font-weight: 700; font-size: .88rem; color: var(--text, #222); }
        .cfm-close-btn {
            background: none;
            border: none;
            font-size: 1.2rem;
            cursor: pointer;
            color: var(--text3, #999);
            line-height: 1;
        }
        .cfm-body {
            padding: 14px 16px;
            font-size: .8rem;
            line-height: 1.5;
            color: var(--text2, #555);
        }
        .cfm-body p { margin: 0; }
        .cfm-footer {
            padding: 10px 16px 14px;
            display: flex;
            gap: 8px;
            justify-content: flex-end;
            border-top: 1px solid var(--border, #e0e0e0);
        }
        .cfm-btn {
            font-size: .78rem;
            font-weight: 700;
            cursor: pointer;
            font-family: var(--font, Arial, sans-serif);
            border-radius: 0;
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .cfm-cancel {
            padding: 8px 18px;
            background: none;
            border: 1px solid var(--border2, #ccc);
            color: var(--text, #222);
        }
        .cfm-confirm {
            padding: 8px 22px;
            color: #fff;
            border: none;
        }
        @media (max-width: 480px) {
            .cfm-footer { flex-direction: column-reverse; }
            .cfm-btn { width: 100%; justify-content: center; }
        }

        /* ── Step Progress Notification (bottom-right) ── */
        .spn-wrap {
            position: fixed;
            bottom: 20px;
            right: 16px;
            z-index: 10500;
            background: #0d1b2a;
            border-left: 4px solid #42b72a;
            padding: 11px 10px 11px 13px;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 6px 24px rgba(0,0,0,0.25);
            width: 230px;
            max-width: calc(100vw - 32px);
            opacity: 0;
            transform: translateY(14px);
            transition: opacity 0.25s ease, transform 0.25s ease;
        }
        .spn-wrap.spn-show { opacity: 1; transform: translateY(0); }
        .spn-wrap.spn-hide { opacity: 0; transform: translateY(14px); }
        .spn-left { flex: 1; min-width: 0; }
        .spn-badge {
            display: inline-flex; align-items: center; gap: 4px;
            background: rgba(66,183,42,0.15); border: 1px solid rgba(66,183,42,0.3);
            color: #42b72a; font-size: 0.62rem; font-weight: 800;
            padding: 2px 7px; text-transform: uppercase; letter-spacing: 0.05em;
            margin-bottom: 4px;
        }
        .spn-badge i { font-size: 0.7rem; }
        .spn-name {
            color: #fff; font-size: 0.8rem; font-weight: 700;
            margin-bottom: 6px; white-space: nowrap;
            overflow: hidden; text-overflow: ellipsis;
        }
        .spn-dots { display: flex; gap: 4px; align-items: center; }
        .spn-dot { width: 6px; height: 6px; background: rgba(255,255,255,0.18); display: block; }
        .spn-dot-done   { background: #42b72a; }
        .spn-dot-active { background: #1877f2; width: 13px; }
        .spn-close {
            background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1);
            color: rgba(255,255,255,0.45); width: 20px; height: 20px;
            display: flex; align-items: center; justify-content: center;
            cursor: pointer; font-size: 0.58rem; flex-shrink: 0;
            align-self: flex-start; transition: none;
        }

        @media (max-width: 768px) {
            .spn-wrap {
                bottom: 10px; right: 8px;
                width: auto; max-width: calc(100vw - 16px);
                padding: 7px 8px 7px 10px;
                gap: 7px;
            }
            .spn-badge  { font-size: 0.56rem; padding: 1px 5px; margin-bottom: 2px; }
            .spn-name   { font-size: 0.7rem; margin-bottom: 4px; }
            .spn-dot    { width: 5px; height: 5px; }
            .spn-dot-active { width: 10px; }
            .spn-dots   { gap: 3px; }
            .spn-close  { width: 18px; height: 18px; font-size: 0.52rem; }
        }

        /* ── Regular Notifications (top-right, white card) ── */
        .lesson-notification {
            position: fixed;
            right: 16px;
            top: 20px;
            z-index: 10500;
            width: 290px;
            max-width: calc(100vw - 32px);
            background: #fff;
            border: 1px solid #e4e6eb;
            box-shadow: 0 4px 16px rgba(0,0,0,0.12);
            display: flex;
            align-items: center;
            gap: 9px;
            padding: 9px 9px 9px 0;
            opacity: 0;
            transform: translateX(22px);
            transition: opacity 0.25s ease, transform 0.25s ease, top 0.25s ease;
            cursor: default;
        }
        .lesson-notification.ln-show { opacity: 1; transform: translateX(0); }
        .lesson-notification.ln-hide { opacity: 0; transform: translateX(22px); }
        .ln-accent { width: 4px; align-self: stretch; flex-shrink: 0; }
        .ln-icon   { font-size: 0.95rem; flex-shrink: 0; display: flex; align-items: center; }
        .ln-msg    { flex: 1; font-size: 0.8rem; font-weight: 600; color: #1c1e21; line-height: 1.4; }
        .ln-close  {
            background: none; border: none; color: #bbb;
            font-size: 0.65rem; cursor: pointer; padding: 0;
            width: 20px; height: 20px;
            display: flex; align-items: center; justify-content: center;
            flex-shrink: 0; transition: none;
        }

        @media (max-width: 768px) {
            .lesson-notification {
                right: 8px;
                width: calc(100vw - 16px);
                max-width: 310px;
                padding: 7px 7px 7px 0;
                gap: 7px;
            }
            .ln-msg   { font-size: 0.74rem; }
            .ln-icon  { font-size: 0.85rem; }
            .ln-close { width: 18px; height: 18px; font-size: 0.6rem; }
        }
        
        .editing-banner {
            background: #f7b928;
            color: white;
            padding: 14px 18px;
            margin-bottom: 16px;
            display: none;
        }
        .banner-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .banner-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.25rem;
            cursor: pointer;
            padding: 0;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .banner-close:hover { background: rgba(255,255,255,0.2); }
        
        .save-lesson-btn {
            background: #42b72a;
            color: white;
            border: none;
            padding: 10px 20px;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.9375rem;
            transition: background 0.2s ease;
            margin: 10px 5px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .save-lesson-btn:hover { background: #36a420; }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to   { opacity: 1; }
        }
        @keyframes modalScaleIn {
            from { opacity: 0; transform: scale(0.9); }
            to   { opacity: 1; transform: scale(1);   }
        }
        @keyframes slideInRight {
            from { opacity: 0; transform: translateX(80px); }
            to   { opacity: 1; transform: translateX(0);    }
        }
        
        @media (max-width: 768px) {
            .lesson-notification {
                right: 10px;
                left: 10px;
                min-width: auto;
                top: 10px;
                font-size: 0.875rem;
                padding: 11px 14px;
            }
        }
    `;
    document.head.appendChild(style);
}
function enhanceExistingFormSubmission() {
    try {
        const submitBtn = document.getElementById('submit-lesson-plan') || 
                         document.querySelector('button[type="submit"]') ||
                         document.querySelector('.submit-btn');
        if (submitBtn && !submitBtn.dataset.enhanced) {
            submitBtn.dataset.enhanced = 'true';
            const originalHandler = submitBtn.onclick;
            submitBtn.onclick = function(e) {
                e.preventDefault();
                const saved = manualSaveLessonPlan();
                if (saved && originalHandler) {
                    originalHandler.call(this, e);
                } else if (saved && typeof updateContent === 'function') {
                    updateContent();
                }
            };
        }
    } catch (error) {
    }
}
function initializeLessonPlanFolderSystem() {
    try {
        addEssentialStyles();
        setupAutoSaveSystem();
        enhanceExistingFormSubmission();
        initDateTimeWidget();
        if (typeof(Storage) === "undefined") {
            showLessonNotification("Browser storage not supported — lesson plan won't be saved after closing", "warning");
        }
    } catch (error) {}
}
function addPdfLoaderStyles() {
    if (document.querySelector('#pdfLoaderStyles')) return;
    const style = document.createElement('style');
    style.id = 'pdfLoaderStyles';
    style.textContent = `
        .pdf-loader-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.72);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 99999;
            animation: plFadeIn 0.25s ease;
        }
        @keyframes plFadeIn { from { opacity:0; } to { opacity:1; } }

        .pdf-loader-card {
            background: #0d1b2a;
            width: 92%;
            max-width: 380px;
            border-top: 4px solid #1877f2;
            padding: 32px 28px 24px;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            animation: plSlideUp 0.35s cubic-bezier(0.22,1,0.36,1) both;
        }
        @keyframes plSlideUp {
            from { opacity:0; transform:translateY(30px); }
            to   { opacity:1; transform:translateY(0); }
        }

        /* ── Ring spinner ── */
        .pl-ring-wrap {
            position: relative;
            width: 80px;
            height: 80px;
            margin: 0 auto 20px;
        }
        .pl-ring {
            position: absolute;
            inset: 0;
            border: 3px solid rgba(255,255,255,0.07);
            border-top-color: #1877f2;
            border-right-color: #42b72a;
            animation: plSpin 1s linear infinite;
        }
        .pl-ring-2 {
            inset: 10px;
            border-width: 2px;
            border-top-color: transparent;
            border-right-color: transparent;
            border-bottom-color: #f7b928;
            border-left-color: #f7b928;
            animation: plSpin 1.6s linear infinite reverse;
        }
        @keyframes plSpin {
            to { transform: rotate(360deg); }
        }
        .pl-icon {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-size: 1.5rem;
        }

        /* ── Text ── */
        .pl-title {
            color: #fff;
            font-size: 1rem;
            font-weight: 800;
            margin: 0 0 4px;
            letter-spacing: 0.01em;
        }
        .pl-status {
            color: #42b72a;
            font-size: 0.72rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            margin: 0 0 20px;
            min-height: 1em;
        }

        /* ── Thin progress bar ── */
        .pl-bar-wrap {
            background: rgba(255,255,255,0.08);
            height: 3px;
            overflow: hidden;
            margin-bottom: 22px;
        }
        .pl-bar {
            height: 100%;
            background: linear-gradient(90deg, #1877f2, #42b72a);
            width: 20%;
            animation: plBar 2.5s ease-in-out infinite alternate;
        }
        @keyframes plBar {
            from { width: 15%; margin-left: 0; }
            to   { width: 60%; margin-left: 40%; }
        }

        /* ── Tips card ── */
        .pl-tip-wrap {
            background: rgba(255,255,255,0.05);
            border-left: 3px solid #1877f2;
            padding: 10px 13px;
            text-align: left;
        }
        .pl-tip-label {
            color: #1877f2;
            font-size: 0.6rem;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            margin-bottom: 5px;
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .pl-tip-text {
            color: rgba(255,255,255,0.75);
            font-size: 0.76rem;
            line-height: 1.55;
            margin: 0;
            min-height: 2.5em;
        }
        .pl-tip-dots {
            display: flex;
            gap: 5px;
            justify-content: center;
            margin-top: 12px;
        }
        .pl-tip-dot {
            width: 5px; height: 5px;
            background: rgba(255,255,255,0.2);
            display: block;
            transition: background 0.3s;
        }
        .pl-tip-dot.active { background: #1877f2; width: 12px; }

        @media (max-width: 480px) {
            .pdf-loader-card { padding: 24px 18px 18px; }
            .pl-ring-wrap { width: 64px; height: 64px; margin-bottom: 16px; }
            .pl-icon { font-size: 1.2rem; }
            .pl-title { font-size: 0.9rem; }
            .pl-tip-text { font-size: 0.72rem; }
        }
    `;
    document.head.appendChild(style);
}

const _plTips = [
    { icon: 'bi-lightning-charge-fill', text: 'Your lesson plan is saved automatically — no data is lost even if you close the browser.' },
    { icon: 'bi-shield-check',           text: 'All your data stays on your device — nothing is sent to external servers.' },
    { icon: 'bi-file-earmark-pdf',       text: 'Download a backup copy anytime from the lesson plan view — no internet needed.' },
    { icon: 'bi-calendar2-check',        text: 'Each lesson plan records the date, class and stream — great for term reports.' },
];

function _buildLoaderHTML() {
    const dots = _plTips.map((_, i) =>
        `<span class="pl-tip-dot${i === 0 ? ' active' : ''}"></span>`
    ).join('');
    return `
        <div id="pdfLoader" class="pdf-loader-overlay">
            <div class="pdf-loader-card">
                <div class="pl-ring-wrap">
                    <div class="pl-ring"></div>
                    <div class="pl-ring pl-ring-2"></div>
                    <div class="pl-icon"><i class="bi bi-file-earmark-pdf"></i></div>
                </div>
                <h3 class="pl-title">Generating Your PDF</h3>
                <p class="pl-status" id="plStatus">Preparing content…</p>
                <div class="pl-bar-wrap"><div class="pl-bar"></div></div>
                <div class="pl-tip-wrap">
                    <div class="pl-tip-label"><i class="bi bi-lightbulb-fill"></i> Quick Tip</div>
                    <p class="pl-tip-text" id="plTipText">${_plTips[0].text}</p>
                </div>
                <div class="pl-tip-dots" id="plTipDots">${dots}</div>
            </div>
        </div>
    `;
}

let _plTipTimer = null;
function _startTipCycle() {
    let idx = 0;
    _plTipTimer = setInterval(() => {
        idx = (idx + 1) % _plTips.length;
        const el = document.getElementById('plTipText');
        const dots = document.querySelectorAll('.pl-tip-dot');
        if (el) { el.style.opacity = 0; setTimeout(() => { el.textContent = _plTips[idx].text; el.style.opacity = 1; el.style.transition = 'opacity 0.4s'; }, 300); }
        dots.forEach((d, i) => { d.classList.toggle('active', i === idx); });
    }, 3000);
}

const _plStatuses = ['Preparing content…', 'Processing layout…', 'Rendering pages…', 'Finalizing PDF…'];

function showPdfLoader() {
    addPdfLoaderStyles();
    document.body.insertAdjacentHTML('beforeend', _buildLoaderHTML());
    document.body.style.overflow = 'hidden';
    _startTipCycle();
}

function hidePdfLoader() {
    clearInterval(_plTipTimer);
    _plTipTimer = null;
    const loader = document.getElementById('pdfLoader');
    if (loader) loader.remove();
    document.body.style.overflow = 'auto';
}

function showPdfLoaderWithProgress() {
    addPdfLoaderStyles();
    document.body.insertAdjacentHTML('beforeend', _buildLoaderHTML());
    document.body.style.overflow = 'hidden';
    _startTipCycle();
    _plStatuses.forEach((msg, i) => {
        setTimeout(() => {
            const el = document.getElementById('plStatus');
            if (el) el.textContent = msg;
        }, i * 900);
    });
}
function recordLessonPlanToTracker() {
    try {
        const subject       = document.getElementById('subject')?.value || '';
        const classes       = document.getElementById('classes')?.value || '';
        const streams       = document.getElementById('streams')?.value || '';
        const specificLesson = document.getElementById('specificLesson')?.value || '';
        const teacherName   = document.getElementById('teacherName')?.value || '';
        const school        = document.getElementById('school')?.value || '';
        const dateVal       = document.getElementById('date')?.value || new Date().toISOString().split('T')[0];

        if (!subject || !classes || !specificLesson) return;

        const existing = getTrackerData();

        const matchIndex = existing.findIndex(r =>
            r.specificLesson.trim().toLowerCase() === specificLesson.trim().toLowerCase() &&
            r.subject.trim().toLowerCase()        === subject.trim().toLowerCase() &&
            r.classes.trim().toLowerCase()        === classes.trim().toLowerCase()
        );

        if (matchIndex !== -1) {
            existing[matchIndex] = Object.assign({}, existing[matchIndex], {
                streams:     streams,
                teacherName: teacherName,
                school:      school,
                date:        dateVal,
                timestamp:   new Date().toISOString(),
                updatedAt:   new Date().toISOString(),
                timesEdited: (existing[matchIndex].timesEdited || 1) + 1
            });
        } else {
            existing.push({
                id:            generateUniqueId(),
                subject:       subject,
                classes:       classes,
                streams:       streams,
                specificLesson: specificLesson,
                teacherName:   teacherName,
                school:        school,
                date:          dateVal,
                timestamp:     new Date().toISOString(),
                updatedAt:     null,
                timesEdited:   1,
                downloaded:    false,
                downloadCount: 0
            });
        }

        localStorage.setItem('lessonPlanTracker', JSON.stringify(existing));
    } catch (e) {}
}
function getTrackerData() {
    try {
        const stored = localStorage.getItem('lessonPlanTracker');
        return stored ? JSON.parse(stored) : [];
    } catch (e) { return []; }
}

function markTrackerRecordDownloaded() {
    try {
        const subject        = document.getElementById('subject')?.value || '';
        const classes        = document.getElementById('classes')?.value || '';
        const specificLesson = document.getElementById('specificLesson')?.value || '';
        if (!subject || !classes || !specificLesson) return;

        const records = getTrackerData();
        const idx = records.findIndex(r =>
            r.specificLesson.trim().toLowerCase() === specificLesson.trim().toLowerCase() &&
            r.subject.trim().toLowerCase()        === subject.trim().toLowerCase() &&
            r.classes.trim().toLowerCase()        === classes.trim().toLowerCase()
        );
        if (idx !== -1) {
            records[idx].downloaded    = true;
            records[idx].downloadCount = (records[idx].downloadCount || 0) + 1;
            records[idx].lastDownloadedAt = new Date().toISOString();
            localStorage.setItem('lessonPlanTracker', JSON.stringify(records));
        }
    } catch (e) {}
}
function initDateTimeWidget() {
    if (document.getElementById('lpDateTimeWidget')) return;

    const isMobile = () => window.innerWidth < 768;
    const isHidden = isMobile() ? localStorage.getItem('ldtHidden') !== 'false' : false;

    const widget = document.createElement('div');
    widget.id = 'lpDateTimeWidget';
    widget.innerHTML = `
        <div class="ldt-full" id="ldtFull" style="display:${isHidden ? 'none' : 'flex'}">
            <div class="ldt-inner">
                <div class="ldt-left">
                    <div class="ldt-day"  id="ldtDay"></div>
                    <div class="ldt-date" id="ldtDate"></div>
                </div>
                <div class="ldt-divider"></div>
                <div class="ldt-right">
                    <div class="ldt-time"  id="ldtTime"></div>
                    <div class="ldt-ampm"  id="ldtAmpm"></div>
                </div>
                <button class="ldt-hide-btn" id="ldtHideBtn" title="Hide clock">
                    <i class="bi bi-chevron-down"></i>
                </button>
            </div>
        </div>
        <button class="ldt-show-btn" id="ldtShowBtn" title="Show clock" style="display:${isHidden ? 'flex' : 'none'}">
            <i class="bi bi-clock"></i>
        </button>
    `;
    document.body.appendChild(widget);

    // Restore pointer-events correctly on load
    if (isHidden) {
        document.getElementById('lpDateTimeWidget').style.pointerEvents = 'none';
        document.getElementById('ldtShowBtn').style.pointerEvents = 'auto';
    }

    const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    function tick() {
        const now  = new Date();
        const h    = now.getHours();
        const m    = String(now.getMinutes()).padStart(2,'0');
        const sc   = String(now.getSeconds()).padStart(2,'0');
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12  = String(h % 12 || 12).padStart(2,'0');
        const dayEl  = document.getElementById('ldtDay');
        const dateEl = document.getElementById('ldtDate');
        const timeEl = document.getElementById('ldtTime');
        const amEl   = document.getElementById('ldtAmpm');
        if (dayEl)  dayEl.textContent  = days[now.getDay()];
        if (dateEl) dateEl.textContent = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
        if (timeEl) timeEl.textContent = `${h12}:${m}:${sc}`;
        if (amEl)   amEl.textContent   = ampm;
    }

    tick();
    setInterval(tick, 1000);

    function applyBodyPadding() {
        // Widget is at middle-left on mobile, no body padding needed
        document.body.style.paddingBottom = '';
    }

    document.getElementById('ldtHideBtn').addEventListener('click', function() {
        if (!isMobile()) return;
        document.getElementById('ldtFull').style.display = 'none';
        const showBtn = document.getElementById('ldtShowBtn');
        showBtn.style.display = 'flex';
        localStorage.setItem('ldtHidden', 'true');
        document.getElementById('lpDateTimeWidget').style.pointerEvents = 'none';
        showBtn.style.pointerEvents = 'auto';
        setTimeout(applyBodyPadding, 50);
    });

    document.getElementById('ldtShowBtn').addEventListener('click', function() {
        document.getElementById('ldtFull').style.display = 'flex';
        document.getElementById('ldtShowBtn').style.display = 'none';
        localStorage.setItem('ldtHidden', 'false');
        document.getElementById('lpDateTimeWidget').style.pointerEvents = 'auto';
        setTimeout(applyBodyPadding, 50);
    });

    window.addEventListener('resize', function() {
        if (!isMobile()) {
            document.getElementById('ldtFull').style.display = 'flex';
            document.getElementById('ldtShowBtn').style.display = 'none';
            document.getElementById('lpDateTimeWidget').style.pointerEvents = 'auto';
            document.body.style.paddingBottom = '';
        } else if (localStorage.getItem('ldtHidden') === 'true') {
            document.getElementById('ldtFull').style.display = 'none';
            const showBtn = document.getElementById('ldtShowBtn');
            showBtn.style.display = 'flex';
            document.getElementById('lpDateTimeWidget').style.pointerEvents = 'none';
            showBtn.style.pointerEvents = 'auto';
        }
        setTimeout(applyBodyPadding, 50);
    });

    // Apply after widget has rendered
    setTimeout(applyBodyPadding, 100);

    addDateTimeWidgetStyles();
}

function addDateTimeWidgetStyles() {
    if (document.querySelector('#ldtStyles')) return;
    const s = document.createElement('style');
    s.id = 'ldtStyles';
    s.textContent = `
        @import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');

        #lpDateTimeWidget {
            position: fixed;
            bottom: 16px;
            left: 16px;
            z-index: 9990;
            animation: ldt-fadein 0.4s ease both;
        }
        @keyframes ldt-fadein {
            from { opacity: 0; }
            to   { opacity: 1; }
        }

        .ldt-full { display: flex; }

        .ldt-inner {
            display: flex;
            align-items: center;
            background: #0d1b2a;
            border-top: 3px solid #1877f2;
            padding: 8px 8px 8px 14px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            min-width: 200px;
            gap: 0;
        }

        .ldt-left {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 2px;
            flex: 1;
        }

        .ldt-day {
            font-size: 0.68rem;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #42b72a;
        }

        .ldt-date {
            font-size: 0.78rem;
            font-weight: 600;
            color: rgba(255,255,255,0.75);
            letter-spacing: 0.02em;
        }

        .ldt-divider {
            width: 1px;
            height: 34px;
            background: rgba(255,255,255,0.12);
            margin: 0 12px;
            flex-shrink: 0;
        }

        .ldt-right {
            display: flex;
            align-items: baseline;
            gap: 4px;
        }

        .ldt-time {
            font-size: 1.25rem;
            font-weight: 800;
            color: #ffffff;
            font-variant-numeric: tabular-nums;
            letter-spacing: 0.02em;
            line-height: 1;
        }

        .ldt-ampm {
            font-size: 0.65rem;
            font-weight: 700;
            color: #1877f2;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            align-self: flex-end;
            margin-bottom: 2px;
        }

        /* Hide button — only visible on mobile/tablet */
        .ldt-hide-btn {
            background: rgba(255,255,255,0.07);
            border: 1px solid rgba(255,255,255,0.1);
            color: rgba(255,255,255,0.5);
            width: 26px;
            height: 26px;
            display: none;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 0.7rem;
            flex-shrink: 0;
            margin-left: 10px;
            align-self: center;
            transition: none;
        }

        /* Small clock icon — middle-left, tiny */
        .ldt-show-btn {
            width: 28px;
            height: 28px;
            background: #0d1b2a;
            border: 2px solid #1877f2;
            border-left: none;
            color: #1877f2;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 0.8rem;
            box-shadow: 2px 2px 10px rgba(0,0,0,0.3);
            transition: none;
            opacity: 0.85;
        }

        /* ── Below 768px: middle-left, fully inline, ultra-compact ── */
        @media (max-width: 768px) {
            #lpDateTimeWidget {
                bottom: auto;
                top: 50%;
                left: 0;
                transform: translateY(-50%);
            }
            .ldt-inner {
                padding: 5px 6px 5px 7px;
                min-width: unset;
                flex-direction: row;
                align-items: center;
                gap: 5px;
                border-top: none;
                border-left: 3px solid #1877f2;
            }
            .ldt-left {
                flex-direction: row;
                align-items: center;
                gap: 4px;
                flex: none;
            }
            .ldt-day   { font-size: 0.52rem; letter-spacing: 0.04em; }
            .ldt-date  { font-size: 0.52rem; letter-spacing: 0; }
            .ldt-divider {
                width: 1px; height: 18px;
                margin: 0 3px;
            }
            .ldt-right { gap: 2px; align-items: baseline; }
            .ldt-time  { font-size: 0.72rem; letter-spacing: 0; }
            .ldt-ampm  { font-size: 0.48rem; margin-bottom: 0; }
            .ldt-hide-btn {
                display: flex;
                width: 16px; height: 16px;
                font-size: 0.5rem;
                margin-left: 4px;
                flex-shrink: 0;
            }
            .ldt-show-btn {
                width: 22px; height: 22px;
                font-size: 0.65rem;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #lpDateTimeWidget { animation: none; }
        }
    `;
    document.head.appendChild(s);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeLessonPlanFolderSystem);
} else {
    initializeLessonPlanFolderSystem();
}
