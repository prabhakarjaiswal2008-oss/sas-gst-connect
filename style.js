// ------------------------------------------------------------------
// 1. INITIAL SAMPLE DATA & LOCALSTORAGE STATE MANAGEMENT
// ------------------------------------------------------------------
const STORAGE_KEY = 'sas_gst_connect_en_v2';

const defaultData = {
    professionals: [
        {
            id: 'pro_1',
            email: 'rahul.ca@example.com',
            name: 'CA Rahul Sharma',
            city: 'Lucknow',
            phone: '9839012345',
            expertise: 'GST Return Filing',
            experience: '8 Years',
            bio: 'Chartered Accountant specializing in monthly GSTR-1, GSTR-3B, and annual GST reconciliations.'
        },
        {
            id: 'pro_2',
            email: 'priya.tax@example.com',
            name: 'Adv. Priya Gupta',
            city: 'Delhi',
            phone: '9811054321',
            expertise: 'GST Audit & Notice',
            experience: '6 Years',
            bio: 'GST Tax Practitioner handling department notices, GST registrations, and compliance audits.'
        },
        {
            id: 'pro_3',
            email: 'ankit.gst@example.com',
            name: 'Ankit Tiwari (GSTP)',
            city: 'Kanpur',
            phone: '9415098765',
            expertise: 'GST Registration',
            experience: '5 Years',
            bio: 'Fast GST registration, e-Way bill setup, and complete accounting support for MSMEs.'
        }
    ],
    clients: [
        {
            id: 'cli_1',
            email: 'amit.verma@example.com',
            name: 'Amit Verma',
            businessName: 'Verma Traders & Co.',
            city: 'Lucknow',
            phone: '9935011223',
            gstin: '09AABCV1234F1Z5',
            requirement: 'Monthly GST Filing & Compliance',
            addedByProId: null
        },
        {
            id: 'cli_2',
            email: 'neha.enterprise@example.com',
            name: 'Neha Kapoor',
            businessName: 'Kapoor Fashion Studio',
            city: 'Delhi',
            phone: '9871044556',
            gstin: '07AAECK5678M1Z2',
            requirement: 'New GST Registration & Return Filing',
            addedByProId: null
        }
    ],
    requests: [
        {
            id: 'req_101',
            clientId: 'cli_1',
            proId: 'pro_1',
            serviceType: 'Monthly GST Return Filing (GSTR-1 & 3B)',
            message: 'We require ongoing monthly GSTR-1 and GSTR-3B filing support for our wholesale trading business.',
            status: 'accepted',
            date: '2026-12-01'
        },
        {
            id: 'req_102',
            clientId: 'cli_2',
            proId: 'pro_1',
            serviceType: 'GST Notice / Audit Reply',
            message: 'Need assistance preparing a formal reply to an ITC mismatch notice for FY 2024-25.',
            status: 'pending',
            date: '2026-12-04'
        }
    ],
    tasks: [
        {
            id: 'tsk_1',
            proId: 'pro_1',
            clientId: 'cli_1',
            title: 'GSTR-1 Sales Return Filing (Nov 2026)',
            dueDate: '2026-12-11',
            status: 'pending'
        },
        {
            id: 'tsk_2',
            proId: 'pro_1',
            clientId: 'cli_1',
            title: 'GSTR-3B Tax Payment & Summary (Oct 2026)',
            dueDate: '2026-11-20',
            status: 'done'
        }
    ],
    documents: [
        {
            id: 'doc_1',
            clientId: 'cli_1',
            proId: 'pro_1',
            uploadedByRole: 'professional',
            uploaderName: 'CA Rahul Sharma',
            title: 'GST Registration Certificate (REG-06)',
            category: 'GST Registration Certificate',
            date: '2026-10-15',
            summary: 'Official GSTIN Registration Certificate verified for Verma Traders & Co. Active taxpayer status confirmed.'
        },
        {
            id: 'doc_2',
            clientId: 'cli_1',
            proId: 'pro_1',
            uploadedByRole: 'professional',
            uploaderName: 'CA Rahul Sharma',
            title: 'GSTR-3B Filed Acknowledgement - Oct 2026',
            category: 'GSTR-3B Filed Summary',
            date: '2026-11-19',
            summary: 'Monthly GSTR-3B return successfully filed. Input Tax Credit (ITC) reconciled with GSTR-2B.'
        },
        {
            id: 'doc_3',
            clientId: 'cli_1',
            proId: null,
            uploadedByRole: 'client',
            uploaderName: 'Amit Verma (Self)',
            title: 'Purchase Invoice Register - Nov 2026',
            category: 'Tax Invoice / Purchase Register',
            date: '2026-12-02',
            summary: 'Client-uploaded B2B purchase invoice summary for November 2026 ITC claim verification.'
        }
    ]
};

let db = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData;
function saveDB() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
        showToast('Storage Limit Reached', 'File size is too large for browser storage. Try a smaller file or keep existing records.', 'error');
    }
}
if (!localStorage.getItem(STORAGE_KEY)) saveDB();

// ------------------------------------------------------------------
// 2. RUNTIME STATE, TOAST, MODAL & NAVIGATION HELPERS
// ------------------------------------------------------------------
let currentUser = null;
let activeViewingDoc = null;
let expandedClientFolderId = null;
let authState = {
    mode: 'register',
    role: 'professional',
    email: '',
    generatedOtp: ''
};

function showToast(title, message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const styleMap = {
        success: { bg: 'bg-emerald-50 border-emerald-200 text-emerald-900', icon: 'fa-circle-check text-emerald-600' },
        error: { bg: 'bg-rose-50 border-rose-200 text-rose-900', icon: 'fa-circle-exclamation text-rose-600' },
        info: { bg: 'bg-white border-slate-200 text-navy-900', icon: 'fa-circle-info text-teal-500' }
    };
    const theme = styleMap[type] || styleMap.info;

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto border rounded-xl p-3.5 shadow-lg flex items-start gap-3 fade-in ${theme.bg}`;
    toast.innerHTML = `
        <i class="fa-solid ${theme.icon} text-base mt-0.5 shrink-0"></i>
        <div class="flex-1 min-w-0">
            <p class="text-xs font-extrabold">${title}</p>
            <p class="text-[11px] opacity-85 mt-0.5 leading-snug">${message}</p>
        </div>
        <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-slate-700 text-xs shrink-0">
            <i class="fa-solid fa-xmark"></i>
        </button>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) toast.remove();
    }, 4500);
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('hidden');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('hidden');
}

function showView(viewId) {
    ['landingView', 'proDashboardView', 'clientDashboardView'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (id === viewId) el.classList.remove('hidden');
            else el.classList.add('hidden');
        }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
    if (currentUser) {
        if (currentUser.role === 'professional') {
            renderProDashboard();
            showView('proDashboardView');
        } else {
            renderClientDashboard();
            showView('clientDashboardView');
        }
    } else {
        renderPublicDirectory();
        showView('landingView');
    }
}

function populateCityDropdowns() {
    const cities = [...new Set(db.professionals.map(p => p.city).filter(Boolean))].sort();
    ['publicCityFilter', 'clientProCityFilter'].forEach(selectId => {
        const select = document.getElementById(selectId);
        if (!select) return;
        const currentVal = select.value;
        select.innerHTML = `<option value="">All Cities</option>` +
            cities.map(city => `<option value="${city}">${city}</option>`).join('');
        if (cities.includes(currentVal)) select.value = currentVal;
    });
}

// Helper to read uploaded file as Data URL so real images/PDFs can be previewed & downloaded
function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            resolve(null);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve({
            name: file.name,
            type: file.type || 'application/octet-stream',
            size: file.size,
            dataUrl: reader.result
        });
        reader.onerror = () => reject(new Error('Failed to read uploaded file'));
        reader.readAsDataURL(file);
    });
}

function renderPublicDirectory() {
    populateCityDropdowns();
    const searchInput = document.getElementById('publicSearchInput');
    const cityFilter = document.getElementById('publicCityFilter');
    const grid = document.getElementById('publicDirectoryGrid');
    if (!grid) return;

    const q = (searchInput ? searchInput.value : '').toLowerCase();
    const city = cityFilter ? cityFilter.value : '';

    const filtered = db.professionals.filter(pro => {
        const matchesText = pro.name.toLowerCase().includes(q) ||
            pro.city.toLowerCase().includes(q) ||
            pro.expertise.toLowerCase().includes(q);
        const matchesCity = !city || pro.city === city;
        return matchesText && matchesCity;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-8 text-sm text-slate-500">No GST Professionals found matching your search.</div>`;
        return;
    }

    grid.innerHTML = filtered.map(pro => `
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    <span class="px-2.5 py-1 bg-teal-50 text-teal-700 text-[11px] font-bold rounded-md">${pro.expertise}</span>
                    <span class="text-xs font-semibold text-slate-500"><i class="fa-solid fa-location-dot text-teal-500 mr-1"></i>${pro.city}</span>
                </div>
                <h3 class="text-lg font-extrabold text-navy-900">${pro.name}</h3>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Experience: ${pro.experience}</p>
                <p class="text-xs text-slate-600 mt-3 leading-relaxed">${pro.bio}</p>
            </div>
            <button onclick="openAuthModal('login', 'client')" class="mt-5 w-full py-2.5 bg-navy-900 hover:bg-teal-500 text-white font-bold text-xs rounded-xl transition-colors">
                Client Login to Connect →
            </button>
        </div>
    `).join('');
}

// ------------------------------------------------------------------
// 4. REGISTER-FIRST & EMAIL OTP AUTHENTICATION FLOW
// ------------------------------------------------------------------
function openAuthModal(mode = 'register', role = 'professional') {
    setAuthMode(mode);
    setAuthRole(role);
    openModal('authModal');
}

function setAuthMode(mode) {
    authState.mode = mode;
    const regBtn = document.getElementById('authModeRegisterBtn');
    const loginBtn = document.getElementById('authModeLoginBtn');
    const panelReg = document.getElementById('authPanelRegister');
    const panelLoginEmail = document.getElementById('authPanelLoginEmail');
    const panelLoginOtp = document.getElementById('authPanelLoginOTP');
    const alertBox = document.getElementById('notRegisteredAlert');

    if (alertBox) alertBox.classList.add('hidden');
    panelLoginOtp.classList.add('hidden');

    if (mode === 'register') {
        regBtn.classList.add('border-teal-500', 'text-teal-600');
        regBtn.classList.remove('border-transparent', 'text-slate-400');
        loginBtn.classList.remove('border-teal-500', 'text-teal-600');
        loginBtn.classList.add('border-transparent', 'text-slate-400');

        panelReg.classList.remove('hidden');
        panelLoginEmail.classList.add('hidden');
    } else {
        loginBtn.classList.add('border-teal-500', 'text-teal-600');
        loginBtn.classList.remove('border-transparent', 'text-slate-400');
        regBtn.classList.remove('border-teal-500', 'text-teal-600');
        regBtn.classList.add('border-transparent', 'text-slate-400');

        panelReg.classList.add('hidden');
        panelLoginEmail.classList.remove('hidden');
    }
    updateAuthRoleUI();
}

function setAuthRole(role) {
    authState.role = role;
    const alertBox = document.getElementById('notRegisteredAlert');
    if (alertBox) alertBox.classList.add('hidden');
    updateAuthRoleUI();
}

function updateAuthRoleUI() {
    const proBtn = document.getElementById('authRoleProBtn');
    const cliBtn = document.getElementById('authRoleClientBtn');
    const regTitle = document.getElementById('regPanelTitle');
    const loginTitle = document.getElementById('loginPanelTitle');
    const dynamicFields = document.getElementById('regDynamicFields');
    const demoContainer = document.getElementById('quickDemoButtons');

    if (authState.role === 'professional') {
        proBtn.className = 'flex-1 py-2 text-xs font-bold rounded-lg transition-all bg-navy-900 text-white shadow-sm';
        cliBtn.className = 'flex-1 py-2 text-xs font-bold rounded-lg transition-all text-slate-600 hover:text-navy-900';
        regTitle.textContent = 'GST Professional Registration';
        loginTitle.textContent = 'GST Professional Login';

        dynamicFields.innerHTML = `
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Primary Expertise *</label>
                    <select id="regExpertise" required class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-teal-500">
                        <option value="GST Return Filing">GST Return Filing</option>
                        <option value="GST Registration">GST Registration</option>
                        <option value="GST Audit & Notice">GST Audit & Notice</option>
                        <option value="Income Tax & Accounting">Income Tax & Accounting</option>
                    </select>
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Experience *</label>
                    <input type="text" id="regExperience" required placeholder="e.g., 5 Years" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-teal-500">
                </div>
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Short Professional Bio</label>
                <textarea id="regBio" rows="2" placeholder="Describe your GST & tax practice..." class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-teal-500"></textarea>
            </div>
        `;

        demoContainer.innerHTML = db.professionals.slice(0, 2).map(p => `
            <button type="button" onclick="fillDemoLogin('${p.email}')" class="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 text-navy-900 hover:text-teal-700 border border-slate-200 rounded-lg text-[11px] font-semibold">
                ${p.name} (${p.email})
            </button>
        `).join('');
    } else {
        cliBtn.className = 'flex-1 py-2 text-xs font-bold rounded-lg transition-all bg-teal-500 text-white shadow-sm';
        proBtn.className = 'flex-1 py-2 text-xs font-bold rounded-lg transition-all text-slate-600 hover:text-navy-900';
        regTitle.textContent = 'GST Client / Business Registration';
        loginTitle.textContent = 'GST Client Login';

        dynamicFields.innerHTML = `
            <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Business / Firm Name *</label>
                <input type="text" id="regBusinessName" required placeholder="e.g., Sharma Enterprises" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-teal-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">GSTIN (Optional)</label>
                    <input type="text" id="regGstin" placeholder="09ABCDE1234F1Z5" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm uppercase focus:outline-none focus:border-teal-500">
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Primary Requirement *</label>
                    <select id="regRequirement" required class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-teal-500">
                        <option value="Monthly GST Return Filing">Monthly GST Filing</option>
                        <option value="New GST Registration">New GST Registration</option>
                        <option value="GST Audit / Notice">GST Audit / Notice</option>
                        <option value="Document Vault & Compliance">Document Vault</option>
                    </select>
                </div>
            </div>
        `;

        demoContainer.innerHTML = db.clients.slice(0, 2).map(c => `
            <button type="button" onclick="fillDemoLogin('${c.email}')" class="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 text-navy-900 hover:text-teal-700 border border-slate-200 rounded-lg text-[11px] font-semibold">
                ${c.businessName} (${c.email})
            </button>
        `).join('');
    }
}

function handleCompleteRegistration(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const phone = document.getElementById('regPhone').value.trim();
    const city = document.getElementById('regCity').value.trim();

    if (authState.role === 'professional') {
        const exists = db.professionals.find(p => p.email.toLowerCase() === email);
        if (exists) {
            showToast('Already Registered', 'This email is already registered as a GST Professional. Please log in.', 'error');
            setAuthMode('login');
            document.getElementById('loginEmailInput').value = email;
            return;
        }
        const expertise = document.getElementById('regExpertise').value;
        const experience = document.getElementById('regExperience').value.trim();
        const bio = document.getElementById('regBio').value.trim() || `Experienced GST Practitioner offering ${expertise} services in ${city}.`;

        const newPro = {
            id: 'pro_' + Date.now(),
            email,
            name,
            city,
            phone,
            expertise,
            experience,
            bio
        };
        db.professionals.push(newPro);
        saveDB();
        renderPublicDirectory();
    } else {
        const businessName = document.getElementById('regBusinessName').value.trim();
        const gstin = document.getElementById('regGstin').value.trim().toUpperCase();
        const requirement = document.getElementById('regRequirement').value;

        // Check if this client was already added manually by a GST Professional
        const existingClient = db.clients.find(c => c.email.toLowerCase() === email);
        if (existingClient) {
            if (!existingClient.addedByProId) {
                showToast('Already Registered', 'This email is already registered as a GST Client. Please log in.', 'error');
                setAuthMode('login');
                document.getElementById('loginEmailInput').value = email;
                return;
            }
            // Upgrade pre-added client record while keeping the exact same clientId, tasks & folder documents intact
            existingClient.name = name;
            existingClient.businessName = businessName;
            existingClient.city = city;
            existingClient.phone = phone;
            if (gstin) existingClient.gstin = gstin;
            existingClient.requirement = requirement;
            existingClient.addedByProId = null; // Now self-registered & active on portal
            saveDB();
        } else {
            const newClient = {
                id: 'cli_' + Date.now(),
                email,
                name,
                businessName,
                city,
                phone,
                gstin,
                requirement,
                addedByProId: null
            };
            db.clients.push(newClient);
            saveDB();
        }
    }

    // Clear registration inputs & switch directly to Login with email pre-filled
    e.target.reset();
    setAuthMode('login');
    document.getElementById('loginEmailInput').value = email;
    showToast(
        'Registration Successful!',
        'Your account has been created. Any documents uploaded for your email are linked to your vault.',
        'success'
    );
}

function fillDemoLogin(email) {
    document.getElementById('loginEmailInput').value = email;
}

function switchToRegisterWithEmail() {
    const email = document.getElementById('loginEmailInput').value.trim();
    setAuthMode('register');
    if (email) document.getElementById('regEmail').value = email;
}

function handleSendOTP(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmailInput').value.trim().toLowerCase();
    const alertBox = document.getElementById('notRegisteredAlert');

    let userProfile = null;
    if (authState.role === 'professional') {
        userProfile = db.professionals.find(p => p.email.toLowerCase() === email);
    } else {
        userProfile = db.clients.find(c => c.email.toLowerCase() === email && !c.addedByProId);
    }

    if (!userProfile) {
        alertBox.classList.remove('hidden');
        showToast('Registration Required', 'No registered account found for this email under the selected role.', 'error');
        return;
    }

    alertBox.classList.add('hidden');
    authState.email = email;
    authState.generatedOtp = String(Math.floor(100000 + Math.random() * 900000));

    document.getElementById('displayTargetEmail').textContent = email;
    document.getElementById('onScreenOtpCode').textContent = authState.generatedOtp;
    document.getElementById('authOtpInput').value = '';

    document.getElementById('authPanelLoginEmail').classList.add('hidden');
    document.getElementById('authPanelLoginOTP').classList.remove('hidden');

    showToast('OTP Sent to Email', `Your 6-digit verification code is ${authState.generatedOtp}`, 'info');
}

function backToLoginEmail() {
    document.getElementById('authPanelLoginOTP').classList.add('hidden');
    document.getElementById('authPanelLoginEmail').classList.remove('hidden');
}

function autoFillOTP() {
    document.getElementById('authOtpInput').value = authState.generatedOtp;
}

function handleVerifyOTP(e) {
    e.preventDefault();
    const enteredOtp = document.getElementById('authOtpInput').value.trim();
    if (enteredOtp !== authState.generatedOtp) {
        showToast('Invalid OTP', 'The verification code you entered does not match. Please try again.', 'error');
        return;
    }

    let profile = null;
    if (authState.role === 'professional') {
        profile = db.professionals.find(p => p.email.toLowerCase() === authState.email);
    } else {
        profile = db.clients.find(c => c.email.toLowerCase() === authState.email);
    }

    if (!profile) return;

    currentUser = { role: authState.role, profile };
    closeModal('authModal');
    updateHeaderForLoggedInUser();

    if (currentUser.role === 'professional') {
        renderProDashboard();
        showView('proDashboardView');
    } else {
        renderClientDashboard();
        showView('clientDashboardView');
    }

    showToast('Login Verified', `Welcome back, ${profile.name}!`, 'success');
}

function updateHeaderForLoggedInUser() {
    const navLinks = document.getElementById('publicNavLinks');
    const headerActions = document.getElementById('headerActions');

    if (currentUser) {
        if (navLinks) navLinks.classList.add('hidden');
        const badgeLabel = currentUser.role === 'professional' ? 'GST Pro' : 'GST Client';
        headerActions.innerHTML = `
            <span class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 text-teal-700 text-xs font-bold rounded-lg">
                <i class="fa-solid fa-circle-check"></i> ${badgeLabel}: ${currentUser.profile.name}
            </span>
            <button onclick="logoutUser()" class="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
            </button>
        `;
    } else {
        if (navLinks) navLinks.classList.remove('hidden');
        headerActions.innerHTML = `
            <button onclick="openAuthModal('login', 'professional')" class="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                <i class="fa-solid fa-right-to-bracket text-teal-500"></i> Login
            </button>
            <button onclick="openAuthModal('register', 'professional')" class="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-teal-500 hover:bg-teal-600 rounded-lg shadow-sm transition-colors">
                <i class="fa-solid fa-user-plus"></i> Register
            </button>
        `;
    }
}

function logoutUser() {
    currentUser = null;
    expandedClientFolderId = null;
    updateHeaderForLoggedInUser();
    renderPublicDirectory();
    showView('landingView');
    showToast('Logged Out', 'You have been securely logged out.', 'info');
}

// ------------------------------------------------------------------
// 5. GST PROFESSIONAL DASHBOARD LOGIC (PER-CLIENT DOCUMENT FOLDERS)
// ------------------------------------------------------------------
function getActiveClientsForPro(proId) {
    const acceptedReqs = db.requests.filter(r => r.proId === proId && r.status === 'accepted');
    const acceptedClientIds = acceptedReqs.map(r => r.clientId);
    const proDocClientIds = db.documents.filter(d => d.proId === proId).map(d => d.clientId);
    const proTaskClientIds = db.tasks.filter(t => t.proId === proId).map(t => t.clientId);

    return db.clients.filter(c =>
        acceptedClientIds.includes(c.id) ||
        c.addedByProId === proId ||
        proDocClientIds.includes(c.id) ||
        proTaskClientIds.includes(c.id)
    );
}

function switchProTab(tabName) {
    ['requests', 'clients'].forEach(t => {
        document.getElementById(`proTab-${t}`).classList.add('hidden');
        const btn = document.getElementById(`proTabBtn-${t}`);
        btn.classList.remove('border-teal-500', 'text-teal-600');
        btn.classList.add('border-transparent', 'text-slate-500');
    });
    document.getElementById(`proTab-${tabName}`).classList.remove('hidden');
    const activeBtn = document.getElementById(`proTabBtn-${tabName}`);
    activeBtn.classList.remove('border-transparent', 'text-slate-500');
    activeBtn.classList.add('border-teal-500', 'text-teal-600');
}

function toggleClientFolder(clientId) {
    expandedClientFolderId = expandedClientFolderId === clientId ? null : clientId;
    renderProDashboard();
}

function renderProDashboard() {
    const pro = currentUser.profile;
    document.getElementById('proWelcomeName').textContent = `Welcome, ${pro.name}`;
    document.getElementById('proWelcomeMeta').textContent = `Expertise: ${pro.expertise} • City: ${pro.city} • Experience: ${pro.experience}`;

    const myRequests = db.requests.filter(r => r.proId === pro.id);
    const newPendingReqs = myRequests.filter(r => r.status === 'pending');
    const activeClients = getActiveClientsForPro(pro.id);

    const myTasks = db.tasks.filter(t => t.proId === pro.id);
    const pendingTasksCount = myTasks.filter(t => t.status === 'pending').length;

    // Update Stats
    document.getElementById('statNewRequests').textContent = newPendingReqs.length;
    document.getElementById('badgeNewReq').textContent = newPendingReqs.length;
    document.getElementById('statActiveClients').textContent = activeClients.length;
    document.getElementById('statPendingTasks').textContent = pendingTasksCount;

    // 1. Render Incoming Requests
    const reqContainer = document.getElementById('proRequestsList');
    if (myRequests.length === 0) {
        reqContainer.innerHTML = `<div class="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">No incoming client requests at the moment.</div>`;
    } else {
        reqContainer.innerHTML = myRequests.map(req => {
            const client = db.clients.find(c => c.id === req.clientId) || { name: 'Client', businessName: 'Business', city: '' };
            const isPending = req.status === 'pending';
            const statusBadge = isPending
                ? 'bg-amber-100 text-amber-800'
                : (req.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800');

            return `
                <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-2">
                            <span class="px-2.5 py-1 text-[11px] font-bold rounded-md ${statusBadge}">${req.status.toUpperCase()}</span>
                            <span class="text-xs text-slate-400">${req.date}</span>
                        </div>
                        <h4 class="font-extrabold text-navy-900 text-base">${req.serviceType}</h4>
                        <p class="text-xs font-bold text-teal-600 mt-0.5">${client.businessName} • ${client.name} (${client.city})</p>
                        <p class="text-xs text-slate-600 mt-2.5 bg-slate-50 p-3 rounded-xl border border-slate-100">"${req.message}"</p>
                    </div>
                    ${isPending ? `
                        <div class="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                            <button onclick="respondToRequest('${req.id}', 'accepted')" class="flex-1 py-2 bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold rounded-xl transition-colors">
                                <i class="fa-solid fa-check mr-1"></i> Accept Client
                            </button>
                            <button onclick="respondToRequest('${req.id}', 'declined')" class="px-4 py-2 bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 text-xs font-bold rounded-xl transition-colors">
                                Decline
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // 2. Render Active Clients List with Integrated Per-Client Document Folder
    const clientsContainer = document.getElementById('proActiveClientsList');
    if (activeClients.length === 0) {
        clientsContainer.innerHTML = `<p class="text-xs text-slate-500 py-4 text-center">No active clients yet. Accept incoming requests or click "+ Add Client" to add your clients directly.</p>`;
    } else {
        clientsContainer.innerHTML = activeClients.map(c => {
            // Fetch all GST documents strictly belonging to this specific client
            const clientDocs = db.documents.filter(d => d.clientId === c.id);
            const isExpanded = expandedClientFolderId === c.id;

            const folderDocsHtml = clientDocs.length === 0
                ? `<p class="text-[11px] text-slate-400 italic py-2 text-center">No GST documents saved in ${c.businessName}'s folder yet.</p>`
                : clientDocs.map(doc => {
                    const isSelf = doc.uploadedByRole === 'client';
                    return `
                        <div class="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                            <div class="min-w-0">
                                <div class="flex items-center gap-1.5">
                                    <i class="fa-solid fa-file-pdf text-rose-500 text-xs shrink-0"></i>
                                    <p class="text-xs font-bold text-navy-900 truncate">${doc.title}</p>
                                </div>
                                <p class="text-[10px] text-slate-400 mt-0.5">
                                    ${doc.category} • ${doc.date} • 
                                    <span class="${isSelf ? 'text-navy-900 font-semibold' : 'text-teal-600 font-semibold'}">
                                        ${isSelf ? 'Client Self-Upload' : 'Saved by You'}
                                    </span>
                                </p>
                            </div>
                            <button onclick="openDocViewer('${doc.id}')" class="px-2.5 py-1.5 bg-slate-100 hover:bg-navy-900 text-navy-900 hover:text-white text-[11px] font-bold rounded-md shrink-0 transition-colors">
                                <i class="fa-solid fa-eye"></i> View
                            </button>
                        </div>
                    `;
                }).join('');

            return `
                <div class="p-4 rounded-xl border ${isExpanded ? 'border-teal-400 bg-teal-50/20' : 'border-slate-200 bg-slate-50/70'} transition-all">
                    <div class="flex items-start justify-between gap-2">
                        <div>
                            <h4 class="font-extrabold text-sm text-navy-900">${c.businessName}</h4>
                            <p class="text-xs text-slate-600">${c.name} • ${c.city}</p>
                            <p class="text-[10px] text-slate-400 mt-0.5">
                                <i class="fa-solid fa-envelope mr-1"></i>${c.email}
                                ${c.gstin ? ` • <span class="font-mono">GSTIN: ${c.gstin}</span>` : ''}
                            </p>
                        </div>
                        <span class="text-[10px] font-bold px-2 py-1 ${c.addedByProId === pro.id ? 'bg-navy-900/10 text-navy-900' : 'bg-teal-50 text-teal-700'} rounded-md whitespace-nowrap">
                            ${c.addedByProId === pro.id ? 'Added by You' : 'Portal Client'}
                        </span>
                    </div>

                    <!-- Direct Per-Client Folder Actions -->
                    <div class="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-200/80">
                        <button onclick="openUploadDocModal('${c.id}')" class="flex-1 py-1.5 px-3 bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5">
                            <i class="fa-solid fa-cloud-arrow-up text-teal-200"></i> + Upload Doc
                        </button>
                        <button onclick="toggleClientFolder('${c.id}')" class="flex-1 py-1.5 px-3 ${isExpanded ? 'bg-teal-500 text-white' : 'bg-white hover:bg-teal-50 text-teal-700 border border-teal-200'} text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5">
                            <i class="fa-solid ${isExpanded ? 'fa-folder-open' : 'fa-folder'}"></i> View Docs (${clientDocs.length})
                        </button>
                    </div>

                    <!-- Expandable Client-Specific Document Folder -->
                    ${isExpanded ? `
                        <div class="mt-3 pt-3 border-t border-teal-200/70 space-y-2 fade-in">
                            <div class="flex items-center justify-between">
                                <span class="text-[11px] font-extrabold text-navy-900 uppercase tracking-wider">
                                    <i class="fa-solid fa-folder-open text-teal-600 mr-1"></i> ${c.businessName}'s Saved Documents
                                </span>
                                <button onclick="openUploadDocModal('${c.id}')" class="text-[11px] font-bold text-teal-600 hover:underline">
                                    + Add Another
                                </button>
                            </div>
                            <div class="space-y-2">
                                ${folderDocsHtml}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // 3. Render Pending Work Tasks
    const tasksContainer = document.getElementById('proTasksList');
    if (myTasks.length === 0) {
        tasksContainer.innerHTML = `<p class="text-xs text-slate-500 py-6 text-center">No pending tasks found. Click "+ Add Work Task" to schedule a compliance filing.</p>`;
    } else {
        tasksContainer.innerHTML = myTasks.map(t => {
            const client = db.clients.find(c => c.id === t.clientId) || { businessName: 'Client' };
            const isDone = t.status === 'done';
            return `
                <div class="p-3.5 rounded-xl border ${isDone ? 'border-slate-100 bg-slate-50/60' : 'border-rose-200 bg-rose-50/20'} flex items-center justify-between gap-3">
                    <div>
                        <span class="text-xs font-bold ${isDone ? 'line-through text-slate-400' : 'text-navy-900'}">${t.title}</span>
                        <p class="text-[11px] text-slate-500 mt-0.5">Client: <strong>${client.businessName}</strong> • Due Date: ${t.dueDate}</p>
                    </div>
                    <button onclick="toggleTaskStatus('${t.id}')" class="px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800 hover:bg-emerald-500 hover:text-white'}">
                        ${isDone ? '<i class="fa-solid fa-check-double mr-1"></i> Completed' : 'Pending (Mark Done)'}
                    </button>
                </div>
            `;
        }).join('');
    }
}

// Open Add Client Modal for GST Professional
function openAddClientModal() {
    openModal('addClientModal');
}

function handleAddClientDirectly(e) {
    e.preventDefault();
    const pro = currentUser.profile;
    const name = document.getElementById('newCliName').value.trim();
    const businessName = document.getElementById('newCliBusiness').value.trim();
    const email = document.getElementById('newCliEmail').value.trim().toLowerCase();
    const phone = document.getElementById('newCliPhone').value.trim();
    const city = document.getElementById('newCliCity').value.trim();
    const gstin = document.getElementById('newCliGstin').value.trim().toUpperCase();
    const initialTask = document.getElementById('newCliTask').value.trim();

    // Check if client email already exists in system; if so, link to this pro
    let clientObj = db.clients.find(c => c.email.toLowerCase() === email);
    if (clientObj) {
        clientObj.addedByProId = pro.id;
        if (gstin) clientObj.gstin = gstin;
    } else {
        clientObj = {
            id: 'cli_' + Date.now(),
            email,
            name,
            businessName,
            city,
            phone,
            gstin,
            requirement: initialTask || 'Ongoing GST Compliance',
            addedByProId: pro.id
        };
        db.clients.push(clientObj);
    }

    // If an initial pending GST work item was specified, add it to the task tracker
    if (initialTask) {
        db.tasks.unshift({
            id: 'tsk_' + Date.now(),
            proId: pro.id,
            clientId: clientObj.id,
            title: initialTask,
            dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
            status: 'pending'
        });
    }

    saveDB();
    e.target.reset();
    closeModal('addClientModal');
    renderProDashboard();
    switchProTab('clients');
    showToast('Client Added', `${businessName} has been added to your active client list.`, 'success');
}

function respondToRequest(reqId, newStatus) {
    const req = db.requests.find(r => r.id === reqId);
    if (!req) return;
    req.status = newStatus;

    if (newStatus === 'accepted') {
        db.tasks.unshift({
            id: 'tsk_' + Date.now(),
            proId: currentUser.profile.id,
            clientId: req.clientId,
            title: `${req.serviceType} - Initial Processing`,
            dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
            status: 'pending'
        });
    }

    saveDB();
    renderProDashboard();
    showToast(
        newStatus === 'accepted' ? 'Client Request Accepted' : 'Request Declined',
        newStatus === 'accepted' ? 'The client is now listed under My Active Clients.' : 'The work request has been declined.',
        newStatus === 'accepted' ? 'success' : 'info'
    );
}

function toggleTaskStatus(taskId) {
    const task = db.tasks.find(t => t.id === taskId);
    if (!task) return;
    task.status = task.status === 'pending' ? 'done' : 'pending';
    saveDB();
    renderProDashboard();
}

function openAddTaskModal() {
    const activeClients = getActiveClientsForPro(currentUser.profile.id);
    if (activeClients.length === 0) {
        showToast('No Active Clients', 'Please add a client or accept a client request before creating tasks.', 'error');
        return;
    }

    document.getElementById('taskClientSelect').innerHTML = activeClients.map(c => `<option value="${c.id}">${c.businessName} (${c.name})</option>`).join('');
    document.getElementById('taskDueDateInput').value = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    openModal('addTaskModal');
}

function handleAddTask(e) {
    e.preventDefault();
    const clientId = document.getElementById('taskClientSelect').value;
    const title = document.getElementById('taskTitleInput').value.trim();
    const dueDate = document.getElementById('taskDueDateInput').value;

    db.tasks.unshift({
        id: 'tsk_' + Date.now(),
        proId: currentUser.profile.id,
        clientId,
        title,
        dueDate,
        status: 'pending'
    });
    saveDB();
    closeModal('addTaskModal');
    document.getElementById('taskTitleInput').value = '';
    renderProDashboard();
    switchProTab('clients');
    showToast('Task Added', 'New GST compliance task has been added.', 'success');
}

function openUploadDocModal(clientId) {
    const client = db.clients.find(c => c.id === clientId);
    if (!client) {
        showToast('Client Not Found', 'Please select a valid client folder.', 'error');
        return;
    }

    document.getElementById('docTargetClientId').value = client.id;
    document.getElementById('uploadTargetClientLabel').textContent = `${client.businessName}'s folder`;
    document.getElementById('docClientDisplay').textContent = `${client.businessName} (${client.name} • ${client.email})`;
    const fileInput = document.getElementById('docFileInput');
    if (fileInput) fileInput.value = '';
    openModal('uploadDocModal');
}

async function handleUploadDocument(e) {
    e.preventDefault();
    const clientId = document.getElementById('docTargetClientId').value;
    const title = document.getElementById('docTitleInput').value.trim();
    const category = document.getElementById('docCategoryInput').value;
    const fileInput = document.getElementById('docFileInput');
    const selectedFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
    const targetClient = db.clients.find(c => c.id === clientId);

    if (!targetClient) return;

    let filePayload = null;
    try {
        filePayload = await readFileAsDataUrl(selectedFile);
    } catch (err) {
        showToast('File Read Error', 'Could not read the selected file.', 'error');
        return;
    }

    db.documents.unshift({
        id: 'doc_' + Date.now(),
        clientId: targetClient.id,
        proId: currentUser.profile.id,
        uploadedByRole: 'professional',
        uploaderName: currentUser.profile.name,
        title,
        category,
        date: new Date().toISOString().split('T')[0],
        fileData: filePayload,
        summary: `Official ${category} (${title}) uploaded directly into ${targetClient.businessName}'s folder by ${currentUser.profile.name}.`
    });

    // Auto-expand this client's folder so the professional immediately sees the document saved inside that client's record
    expandedClientFolderId = targetClient.id;

    saveDB();
    closeModal('uploadDocModal');
    document.getElementById('docTitleInput').value = '';
    if (fileInput) fileInput.value = '';
    renderProDashboard();
    switchProTab('clients');
    showToast(
        'Saved to Client Folder',
        `Document saved inside ${targetClient.businessName}'s record and synced with their client login.`,
        'success'
    );
}

// ------------------------------------------------------------------
// 6. GST CLIENT DASHBOARD LOGIC (INCLUDING SELF DOCUMENT UPLOAD)
// ------------------------------------------------------------------
function switchClientTab(tabName) {
    ['documents', 'search', 'requests'].forEach(t => {
        document.getElementById(`clientTab-${t}`).classList.add('hidden');
        const btn = document.getElementById(`clientTabBtn-${t}`);
        btn.classList.remove('border-teal-500', 'text-teal-600');
        btn.classList.add('border-transparent', 'text-slate-500');
    });
    document.getElementById(`clientTab-${tabName}`).classList.remove('hidden');
    const activeBtn = document.getElementById(`clientTabBtn-${tabName}`);
    activeBtn.classList.remove('border-transparent', 'text-slate-500');
    activeBtn.classList.add('border-teal-500', 'text-teal-600');
}

function renderClientDashboard() {
    const client = currentUser.profile;
    document.getElementById('clientWelcomeName').textContent = `Welcome, ${client.name}`;
    document.getElementById('clientWelcomeMeta').textContent = `Business: ${client.businessName} • City: ${client.city}${client.gstin ? ' • GSTIN: ' + client.gstin : ''}`;

    // 1. Render Client's GST Documents Vault (Self + Professional Uploaded)
    const myDocs = db.documents.filter(d => d.clientId === client.id);
    document.getElementById('badgeClientDocs').textContent = myDocs.length;
    const docsGrid = document.getElementById('clientDocumentsGrid');

    if (myDocs.length === 0) {
        docsGrid.innerHTML = `
            <div class="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center">
                <i class="fa-solid fa-folder-open text-3xl text-slate-300 mb-2"></i>
                <p class="text-sm font-bold text-slate-700">Your GST Document Vault is Empty</p>
                <p class="text-xs text-slate-500 mt-1">Upload your own GST certificates and invoices, or connect with a GST Professional to receive filed returns here.</p>
                <div class="mt-4 flex justify-center gap-3">
                    <button onclick="openClientUploadDocModal()" class="px-4 py-2 bg-navy-900 text-white text-xs font-bold rounded-xl">+ Upload Own Document</button>
                    <button onclick="switchClientTab('search')" class="px-4 py-2 bg-teal-500 text-white text-xs font-bold rounded-xl">Find GST Professionals</button>
                </div>
            </div>
        `;
    } else {
        docsGrid.innerHTML = myDocs.map(doc => {
            const isSelf = doc.uploadedByRole === 'client';
            const pro = doc.proId ? db.professionals.find(p => p.id === doc.proId) : null;
            const sourceText = isSelf ? 'Uploaded by You' : `Uploaded by ${pro ? pro.name : (doc.uploaderName || 'GST Professional')}`;
            const sourceBadge = isSelf
                ? 'bg-navy-900/10 text-navy-900'
                : 'bg-emerald-50 text-emerald-700';

            return `
                <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-3">
                            <span class="px-2.5 py-1 bg-teal-50 text-teal-700 text-[11px] font-bold rounded-md">${doc.category}</span>
                            <span class="text-[11px] text-slate-400">${doc.date}</span>
                        </div>
                        <div class="flex items-start gap-3">
                            <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-lg shrink-0">
                                <i class="fa-solid fa-file-pdf"></i>
                            </div>
                            <div>
                                <h4 class="font-bold text-sm text-navy-900 leading-snug">${doc.title}</h4>
                                <span class="inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] font-bold ${sourceBadge}">
                                    ${sourceText}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button onclick="openDocViewer('${doc.id}')" class="mt-5 w-full py-2.5 bg-navy-900 hover:bg-teal-500 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                        <i class="fa-solid fa-eye"></i> View & Download
                    </button>
                </div>
            `;
        }).join('');
    }

    // 2. Render Search Best GST Professionals
    populateCityDropdowns();
    renderClientProSearch();

    // 3. Render Client's Sent Requests
    const myReqs = db.requests.filter(r => r.clientId === client.id);
    document.getElementById('badgeClientReqs').textContent = myReqs.length;
    const reqList = document.getElementById('clientSentRequestsList');

    if (myReqs.length === 0) {
        reqList.innerHTML = `<div class="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">You haven't sent any work requests yet. Search for a GST Professional to get started.</div>`;
    } else {
        reqList.innerHTML = myReqs.map(req => {
            const pro = db.professionals.find(p => p.id === req.proId) || { name: 'GST Professional', city: '' };
            const badgeStyle = req.status === 'accepted'
                ? 'bg-emerald-100 text-emerald-800'
                : (req.status === 'declined' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800');
            return `
                <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-[11px] font-bold px-2.5 py-1 rounded-md ${badgeStyle}">${req.status.toUpperCase()}</span>
                        <span class="text-xs text-slate-400">${req.date}</span>
                    </div>
                    <h4 class="font-extrabold text-navy-900 text-base">${req.serviceType}</h4>
                    <p class="text-xs text-teal-600 font-bold mt-0.5">Sent to: ${pro.name} (${pro.city})</p>
                    <p class="text-xs text-slate-600 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100">"${req.message}"</p>
                </div>
            `;
        }).join('');
    }
}

// Client Self Document Upload Handlers
function openClientUploadDocModal() {
    const fileInput = document.getElementById('cliDocFileInput');
    if (fileInput) fileInput.value = '';
    openModal('clientUploadDocModal');
}

async function handleClientUploadDocument(e) {
    e.preventDefault();
    const client = currentUser.profile;
    const title = document.getElementById('cliDocTitleInput').value.trim();
    const category = document.getElementById('cliDocCategoryInput').value;
    const notes = document.getElementById('cliDocNotesInput').value.trim();
    const fileInput = document.getElementById('cliDocFileInput');
    const selectedFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;

    let filePayload = null;
    try {
        filePayload = await readFileAsDataUrl(selectedFile);
    } catch (err) {
        showToast('File Read Error', 'Could not read the selected file.', 'error');
        return;
    }

    db.documents.unshift({
        id: 'doc_' + Date.now(),
        clientId: client.id,
        proId: null,
        uploadedByRole: 'client',
        uploaderName: `${client.name} (Self)`,
        title,
        category,
        date: new Date().toISOString().split('T')[0],
        fileData: filePayload,
        summary: notes || `Self-uploaded ${category} (${title}) archived by ${client.businessName}.`
    });

    saveDB();
    e.target.reset();
    closeModal('clientUploadDocModal');
    renderClientDashboard();
    switchClientTab('documents');
    showToast('Document Saved', 'Your GST document has been added to your personal vault.', 'success');
}

function renderClientProSearch() {
    const q = document.getElementById('clientProSearchInput').value.toLowerCase();
    const city = document.getElementById('clientProCityFilter').value;
    const exp = document.getElementById('clientProExpertiseFilter').value;

    const results = db.professionals.filter(pro => {
        const matchText = pro.name.toLowerCase().includes(q) || pro.expertise.toLowerCase().includes(q) || pro.city.toLowerCase().includes(q);
        const matchCity = !city || pro.city === city;
        const matchExp = !exp || pro.expertise.toLowerCase().includes(exp.toLowerCase());
        return matchText && matchCity && matchExp;
    });

    const container = document.getElementById('clientProSearchResults');
    if (results.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-8 text-sm text-slate-500">No GST Professionals found matching your selected filters.</div>`;
        return;
    }

    container.innerHTML = results.map(pro => `
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    <span class="px-2.5 py-1 bg-teal-50 text-teal-700 text-[11px] font-bold rounded-md">${pro.expertise}</span>
                    <span class="text-xs font-semibold text-slate-500"><i class="fa-solid fa-location-dot text-teal-500 mr-1"></i>${pro.city}</span>
                </div>
                <h4 class="text-lg font-extrabold text-navy-900">${pro.name}</h4>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Experience: ${pro.experience}</p>
                <p class="text-xs text-slate-600 mt-3 leading-relaxed">${pro.bio}</p>
            </div>
            <button onclick="openSendRequestModal('${pro.id}')" class="mt-5 w-full py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2">
                <i class="fa-solid fa-paper-plane"></i> Send GST Work Request
            </button>
        </div>
    `).join('');
}

function openSendRequestModal(proId) {
    const pro = db.professionals.find(p => p.id === proId);
    if (!pro) return;
    document.getElementById('reqTargetProId').value = pro.id;
    document.getElementById('reqTargetProName').textContent = `${pro.name} (${pro.city})`;
    openModal('sendRequestModal');
}

function handleSendWorkRequest(e) {
    e.preventDefault();
    const proId = document.getElementById('reqTargetProId').value;
    const serviceType = document.getElementById('reqServiceType').value;
    const message = document.getElementById('reqMessage').value.trim();

    db.requests.unshift({
        id: 'req_' + Date.now(),
        clientId: currentUser.profile.id,
        proId,
        serviceType,
        message,
        status: 'pending',
        date: new Date().toISOString().split('T')[0]
    });
    saveDB();
    closeModal('sendRequestModal');
    document.getElementById('reqMessage').value = '';
    renderClientDashboard();
    switchClientTab('requests');
    showToast('Work Request Sent', 'Your GST work request has been sent to the professional.', 'success');
}

// ------------------------------------------------------------------
// 7. DOCUMENT VIEWER & SIMULATED DOWNLOAD
// ------------------------------------------------------------------
function openDocViewer(docId) {
    const doc = db.documents.find(d => d.id === docId);
    if (!doc) return;
    activeViewingDoc = doc;

    const client = db.clients.find(c => c.id === doc.clientId) || { businessName: 'Client Entity' };
    const pro = doc.proId ? db.professionals.find(p => p.id === doc.proId) : null;
    const uploaderDisplay = doc.uploadedByRole === 'client'
        ? `${client.businessName} (Self-Uploaded)`
        : (pro ? pro.name : (doc.uploaderName || 'GST Professional'));

    document.getElementById('viewerDocTitle').textContent = doc.title;
    document.getElementById('viewerDocMeta').textContent = `Uploaded Date: ${doc.date}`;
    document.getElementById('viewerSourceBadge').textContent = doc.uploadedByRole === 'client' ? 'SELF UPLOADED' : 'PRO VERIFIED';
    document.getElementById('viewerDocCat').textContent = doc.category;
    document.getElementById('viewerClientName').textContent = client.businessName;
    document.getElementById('viewerProName').textContent = uploaderDisplay;
    document.getElementById('viewerDocSummary').textContent = doc.summary;

    // Render actual uploaded image/PDF if available
    const imgEl = document.getElementById('viewerPreviewImage');
    const pdfEl = document.getElementById('viewerPreviewPdf');
    const fallbackEl = document.getElementById('viewerFileMetaFallback');
    const origNameEl = document.getElementById('viewerOriginalFileName');
    const origTypeEl = document.getElementById('viewerOriginalFileType');
    const dlLabelEl = document.getElementById('downloadBtnLabel');

    imgEl.classList.add('hidden');
    imgEl.removeAttribute('src');
    pdfEl.classList.add('hidden');
    pdfEl.removeAttribute('src');
    fallbackEl.classList.add('hidden');

    if (doc.fileData && doc.fileData.dataUrl) {
        const isImage = doc.fileData.type.startsWith('image/');
        const isPdf = doc.fileData.type === 'application/pdf' || doc.fileData.name.toLowerCase().endsWith('.pdf');

        if (isImage) {
            imgEl.src = doc.fileData.dataUrl;
            imgEl.classList.remove('hidden');
        } else if (isPdf) {
            pdfEl.src = doc.fileData.dataUrl;
            pdfEl.classList.remove('hidden');
        } else {
            fallbackEl.classList.remove('hidden');
            origNameEl.textContent = doc.fileData.name;
            origTypeEl.textContent = `File Type: ${doc.fileData.type || 'Attached File'}`;
        }
        dlLabelEl.textContent = 'Download File';
    } else {
        fallbackEl.classList.remove('hidden');
        origNameEl.textContent = `${doc.title} (System Record)`;
        origTypeEl.textContent = 'No external file attached when created';
        dlLabelEl.textContent = 'Download Summary';
    }

    openModal('docViewerModal');
}

function downloadSimulatedDoc() {
    if (!activeViewingDoc) return;

    if (activeViewingDoc.fileData && activeViewingDoc.fileData.dataUrl) {
        const a = document.createElement('a');
        a.href = activeViewingDoc.fileData.dataUrl;
        a.download = activeViewingDoc.fileData.name || `${activeViewingDoc.title.replace(/\s+/g, '_')}`;
        a.click();
        showToast('Download Complete', `Downloaded ${a.download}.`, 'success');
        return;
    }

    const content = `SAS GST CONNECT - DOCUMENT SUMMARY\n----------------------------------\nTitle: ${activeViewingDoc.title}\nCategory: ${activeViewingDoc.category}\nDate: ${activeViewingDoc.date}\nDetails: ${activeViewingDoc.summary}\n`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeViewingDoc.title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Download Complete', 'Document summary file has been downloaded.', 'success');
}

// Initialize Public Directory on Page Load
window.addEventListener('DOMContentLoaded', () => {
    renderPublicDirectory();
});