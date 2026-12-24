import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDw6ZUXn4PUMTo4rj1YJBwJNGQU0RUVGNE",
  authDomain: "instagram-follower-1583c.firebaseapp.com",
  projectId: "instagram-follower-1583c",
  storageBucket: "instagram-follower-1583c.firebasestorage.app",
  messagingSenderId: "1052927832915",
  appId: "1:1052927832915:web:76149b20ad420e76f667a6"
};

const UPI_ID = "hopeful@ptyes";
const PAYEE_NAME = "Instagram Growth";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

if (window.lucide) lucide.createIcons();

window.showToast = function (message, type = "info") {
  let toast = document.getElementById("app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    toast.style.cssText = `
      position: fixed; top: 18px; left: 50%; transform: translateX(-50%);
      padding: 12px 18px; border-radius: 12px; color: #fff; font-size: 13px;
      font-weight: 600; z-index: 9999; box-shadow: 0 8px 20px rgba(0,0,0,0.18);
      max-width: 90%; text-align: center; transition: opacity 0.3s ease;
    `;
    document.body.appendChild(toast);
  }
  toast.style.background = type === "error" ? "#ff2e5f" : type === "success" ? "#16a34a" : "#7b1fe8";
  toast.innerText = message;
  toast.style.opacity = "1";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { toast.style.opacity = "0"; }, 2800);
};

onAuthStateChanged(auth, (user) => {
  const authScreen = document.getElementById("auth-screen");
  const mainApp = document.getElementById("main-app");

  if (user) {
    authScreen.classList.remove("active");
    mainApp.classList.remove("hidden");

    const name = user.displayName || "Instagram User";
    const email = user.email || "";
    const initial = (name[0] || "U").toUpperCase();

    const headerAvatar = document.getElementById("header-avatar");
    const settingsAvatar = document.getElementById("settings-avatar");
    const displayNameEl = document.getElementById("user-display-name");
    const displayEmailEl = document.getElementById("user-display-email");

    if (user.photoURL) {
      const imgTag = `<img src="${user.photoURL}" alt="Profile" style="width:100%;height:100%;object-fit:cover;">`;
      if (headerAvatar) headerAvatar.innerHTML = imgTag;
      if (settingsAvatar) settingsAvatar.innerHTML = imgTag;
    } else {
      if (headerAvatar) headerAvatar.innerText = initial;
      if (settingsAvatar) settingsAvatar.innerText = initial;
    }
    if (displayNameEl) displayNameEl.innerText = name;
    if (displayEmailEl) displayEmailEl.innerText = email;
  } else {
    mainApp.classList.add("hidden");
    authScreen.classList.add("active");
  }
});

window.switchAuthTab = function (tab) {
  const loginTab = document.getElementById("tab-login");
  const signupTab = document.getElementById("tab-signup");
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  const footer = document.getElementById("auth-switch-footer");

  if (tab === "login") {
    loginTab.classList.add("active");
    signupTab.classList.remove("active");
    loginForm.classList.add("active");
    signupForm.classList.remove("active");
    footer.innerHTML = `Don't have an account? <span class="text-purple" onclick="switchAuthTab('signup')">Sign Up</span>`;
  } else {
    signupTab.classList.add("active");
    loginTab.classList.remove("active");
    signupForm.classList.add("active");
    loginForm.classList.remove("active");
    footer.innerHTML = `Already have an account? <span class="text-purple" onclick="switchAuthTab('login')">Login</span>`;
  }
};

window.togglePassword = function (inputId, iconEl) {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
    iconEl.setAttribute("data-lucide", "eye");
  } else {
    input.type = "password";
    iconEl.setAttribute("data-lucide", "eye-off");
  }
  lucide.createIcons();
};

window.handleEmailLogin = async function (e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    showToast("Login successful!", "success");
  } catch (err) {
    showToast(err.message.replace("Firebase: ", ""), "error");
  }
};

window.handleEmailSignup = async function (e) {
  e.preventDefault();
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) await updateProfile(cred.user, { displayName: name });
    showToast("Account created!", "success");
  } catch (err) {
    showToast(err.message.replace("Firebase: ", ""), "error");
  }
};

window.handleGoogleLogin = async function () {
  try {
    await signInWithPopup(auth, googleProvider);
    showToast("Google login successful!", "success");
  } catch (err) {
    showToast(err.message.replace("Firebase: ", ""), "error");
  }
};

window.handleForgotPassword = async function (e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  if (!email) {
    showToast("Please enter your email address first.", "error");
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    showToast("Password reset link sent to your email.", "success");
  } catch (err) {
    showToast(err.message.replace("Firebase: ", ""), "error");
  }
};

window.handleLogout = async function () {
  try {
    await signOut(auth);
    showToast("Logged out successfully.", "info");
  } catch (err) {
    showToast(err.message, "error");
  }
};

window.switchNav = function (viewName, btn) {
  document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById("view-" + viewName);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  if (btn) btn.classList.add("active");
  window.scrollTo(0, 0);
};

// All 6 Services Data
const serviceData = {
  followers: {
    title: "Buy Followers",
    heading: "Buy Instagram Followers",
    sub: "Real • Active • Instant Delivery",
    icon: "users",
    packages: [
      { qty: "500 Followers", desc: "Best for Beginners", price: "₹499", old: "₹999", amount: 499 },
      { qty: "1K Followers", desc: "Grow Your Profile", price: "₹999", old: "₹1,999", amount: 999 },
      { qty: "10K Followers", desc: "Boost Your Reach", price: "₹4,999", old: "₹9,999", amount: 4999, popular: true },
      { qty: "20K Followers", desc: "Go Viral", price: "₹7,999", old: "₹14,999", amount: 7999 },
      { qty: "50K Followers", desc: "For Influencers", price: "₹14,999", old: "₹24,999", amount: 14999 },
      { qty: "100K Followers", desc: "Be a Star", price: "₹24,999", old: "₹39,999", amount: 24999 }
    ]
  },
  likes: {
    title: "Buy Likes",
    heading: "Buy Instagram Likes",
    sub: "Get More Likes, Grow Faster",
    icon: "heart",
    packages: [
      { qty: "100 Likes", desc: "Instant Likes", price: "₹199", old: "₹399", amount: 199 },
      { qty: "500 Likes", desc: "Popular Choice", price: "₹499", old: "₹999", amount: 499, popular: true },
      { qty: "1K Likes", desc: "Best Value", price: "₹999", old: "₹1,999", amount: 999 },
      { qty: "5K Likes", desc: "For Viral Posts", price: "₹3,999", old: "₹6,999", amount: 3999 },
      { qty: "10K Likes", desc: "Max Growth", price: "₹6,999", old: "₹11,999", amount: 6999 }
    ]
  },
  comments: {
    title: "Buy Comments",
    heading: "Buy Instagram Comments",
    sub: "Make Your Post More Engaging",
    icon: "message-circle",
    packages: [
      { qty: "10 Comments", desc: "Real Comments", price: "₹99", old: "₹199", amount: 99 },
      { qty: "50 Comments", desc: "Popular Choice", price: "₹299", old: "₹599", amount: 299, popular: true },
      { qty: "100 Comments", desc: "Boost Engagement", price: "₹499", old: "₹999", amount: 499 },
      { qty: "500 Comments", desc: "Go Viral", price: "₹1,999", old: "₹3,999", amount: 1999 }
    ]
  },
  views: {
    title: "Buy Views",
    heading: "Buy Instagram Views",
    sub: "Fast & Organic Video Views",
    icon: "eye",
    packages: [
      { qty: "1K Views", desc: "Instant Start", price: "₹199", old: "₹399", amount: 199 },
      { qty: "10K Views", desc: "Popular Choice", price: "₹799", old: "₹1,499", amount: 799, popular: true },
      { qty: "50K Views", desc: "Go Viral", price: "₹2,499", old: "₹4,999", amount: 2499 }
    ]
  },
  reels: {
    title: "Buy Reels Views",
    heading: "Buy Instagram Reels Views",
    sub: "Reach Explore Page Fast",
    icon: "play-circle",
    packages: [
      { qty: "5K Reels Views", desc: "Quick Boost", price: "₹299", old: "₹599", amount: 299 },
      { qty: "25K Reels Views", desc: "Popular Choice", price: "₹999", old: "₹1,999", amount: 999, popular: true },
      { qty: "100K Reels Views", desc: "Viral Reach", price: "₹3,499", old: "₹6,999", amount: 3499 }
    ]
  },
  shares: {
    title: "Buy Shares",
    heading: "Buy Instagram Shares",
    sub: "Increase Post Reach Organically",
    icon: "share-2",
    packages: [
      { qty: "100 Shares", desc: "Quick Boost", price: "₹199", old: "₹399", amount: 199 },
      { qty: "500 Shares", desc: "Popular Choice", price: "₹599", old: "₹1,199", amount: 599, popular: true },
      { qty: "2K Shares", desc: "Max Engagement", price: "₹1,499", old: "₹2,999", amount: 1499 }
    ]
  }
};

let selectedPackage = null;

window.openService = function (key) {
  const data = serviceData[key] || serviceData.followers;
  document.getElementById("svc-page-title").innerText = data.title;
  document.getElementById("svc-hero-heading").innerText = data.heading;
  document.getElementById("svc-hero-sub").innerText = data.sub;
  document.getElementById("svc-hero-icon-el").setAttribute("data-lucide", data.icon);
  document.getElementById("svc-page-top-icon").setAttribute("data-lucide", data.icon);

  const container = document.getElementById("packages-container");
  container.innerHTML = "";
  selectedPackage = data.packages.find(p => p.popular) || data.packages[0];

  data.packages.forEach((pkg) => {
    const isSel = pkg === selectedPackage;
    const card = document.createElement("div");
    card.className = "pkg-card" + (isSel ? " selected" : "");
    card.onclick = () => {
      document.querySelectorAll(".pkg-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedPackage = pkg;
    };
    card.innerHTML = `
      ${pkg.popular ? `<span class="popular-tag">Most Popular</span>` : ""}
      <div class="pkg-left">
        <div class="pkg-icon"><i data-lucide="${data.icon}"></i></div>
        <div>
          <div class="pkg-title">${pkg.qty}</div>
          <div class="pkg-sub">${pkg.desc}</div>
        </div>
      </div>
      <div class="pkg-right">
        <div><span class="pkg-old">${pkg.old}</span><span class="pkg-price">${pkg.price}</span></div>
        <div class="radio-circle"></div>
      </div>
    `;
    container.appendChild(card);
  });

  switchNav("service", null);
  lucide.createIcons();
};

// Proceed to Pay -> Open Checkout Page with Dynamic Price & UPI Links
window.proceedOrder = function () {
  if (!selectedPackage) return;

  const amt = selectedPackage.amount;
  const planName = selectedPackage.qty;

  document.getElementById("checkout-plan-name").innerText = planName;
  document.getElementById("checkout-plan-price-badge").innerText = `₹${amt}`;
  document.getElementById("checkout-pay-amount").innerText = `₹${amt}`;

  // Dynamic UPI Deep Links with exact plan amount
  const baseParams = `pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${amt}&cu=INR&tn=${encodeURIComponent(planName)}`;
  const upiUrl = `upi://pay?${baseParams}`;

  document.getElementById("link-navi").href = upiUrl;
  document.getElementById("link-gpay").href = upiUrl;
  document.getElementById("link-paytm").href = upiUrl;
  document.getElementById("link-phonepe").href = upiUrl;

  switchNav("checkout", null);
  lucide.createIcons();
};

// Copy UPI ID
window.copyUpiId = function () {
  navigator.clipboard.writeText(UPI_ID).then(() => {
    showToast("UPI ID copied: " + UPI_ID, "success");
  }).catch(() => {
    showToast("UPI ID: " + UPI_ID, "info");
  });
};

// Preview Screenshot on Upload
window.handleScreenshotSelect = function (event) {
  const file = event.target.files[0];
  if (!file) return;

  document.getElementById("upload-file-name").innerText = file.name;
  const reader = new FileReader();
  reader.onload = function (e) {
    document.getElementById("ss-preview-img").src = e.target.result;
    document.getElementById("ss-preview-wrap").classList.remove("hidden");
  };
  reader.readAsDataURL(file);
};

// Submit Order Validation
window.submitPaymentOrder = function () {
  const username = document.getElementById("ig-username").value.trim();
  const password = document.getElementById("ig-password").value.trim();
  const ssFile = document.getElementById("payment-ss-input").files[0];

  if (!username || !password) {
    showToast("Please enter Instagram Username and Password.", "error");
    return;
  }
  if (!ssFile) {
    showToast("Please upload your payment screenshot.", "error");
    return;
  }

  showToast(`Order submitted for ${selectedPackage.qty}!`, "success");
  switchNav("orders", document.querySelectorAll(".nav-item")[1]);
};
