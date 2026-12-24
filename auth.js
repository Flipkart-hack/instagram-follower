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
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  increment,
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDw6ZUXn4PUMTo4rj1YJBwJNGQU0RUVGNE",
  authDomain: "instagram-follower-1583c.firebaseapp.com",
  projectId: "instagram-follower-1583c",
  storageBucket: "instagram-follower-1583c.firebasestorage.app",
  messagingSenderId: "1052927832915",
  appId: "1:1052927832915:web:76149b20ad420e76f667a6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Dynamic values (synced live from Admin Panel)
let dynamicUpiId = "hopeful@ptyes";
let dynamicPayeeName = "Instagram Growth";
let dynamicQrUrl = "qr-code.jpg";
let appVisibility = { showNavi: true, showGpay: true, showPaytm: true, showPhonePe: true };

let currentUser = null;
let currentWalletBalance = 0;
let selectedPackage = null;
let unsubUser = null;
let unsubTxns = null;
let unsubOrders = null;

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

// ==================== DEFAULT SERVICES DATA ====================
const serviceData = {
  followers: {
    title: "Buy Followers", heading: "Buy Instagram Followers", sub: "Real • Active • Instant Delivery", icon: "users",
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
    title: "Buy Likes", heading: "Buy Instagram Likes", sub: "Get More Likes, Grow Faster", icon: "heart",
    packages: [
      { qty: "100 Likes", desc: "Instant Likes", price: "₹199", old: "₹399", amount: 199 },
      { qty: "500 Likes", desc: "Popular Choice", price: "₹499", old: "₹999", amount: 499, popular: true },
      { qty: "1K Likes", desc: "Best Value", price: "₹999", old: "₹1,999", amount: 999 },
      { qty: "5K Likes", desc: "For Viral Posts", price: "₹3,999", old: "₹6,999", amount: 3999 },
      { qty: "10K Likes", desc: "Max Growth", price: "₹6,999", old: "₹11,999", amount: 6999 }
    ]
  },
  comments: {
    title: "Buy Comments", heading: "Buy Instagram Comments", sub: "Make Your Post More Engaging", icon: "message-circle",
    packages: [
      { qty: "10 Comments", desc: "Real Comments", price: "₹99", old: "₹199", amount: 99 },
      { qty: "50 Comments", desc: "Popular Choice", price: "₹299", old: "₹599", amount: 299, popular: true },
      { qty: "100 Comments", desc: "Boost Engagement", price: "₹499", old: "₹999", amount: 499 },
      { qty: "500 Comments", desc: "Go Viral", price: "₹1,999", old: "₹3,999", amount: 1999 }
    ]
  },
  views: {
    title: "Buy Views", heading: "Buy Instagram Views", sub: "Fast & Organic Video Views", icon: "eye",
    packages: [
      { qty: "1K Views", desc: "Instant Start", price: "₹199", old: "₹399", amount: 199 },
      { qty: "10K Views", desc: "Popular Choice", price: "₹799", old: "₹1,499", amount: 799, popular: true },
      { qty: "50K Views", desc: "Go Viral", price: "₹2,499", old: "₹4,999", amount: 2499 }
    ]
  },
  reels: {
    title: "Buy Reels Views", heading: "Buy Instagram Reels Views", sub: "Reach Explore Page Fast", icon: "play-circle",
    packages: [
      { qty: "5K Reels Views", desc: "Quick Boost", price: "₹299", old: "₹599", amount: 299 },
      { qty: "25K Reels Views", desc: "Popular Choice", price: "₹999", old: "₹1,999", amount: 999, popular: true },
      { qty: "100K Reels Views", desc: "Viral Reach", price: "₹3,499", old: "₹6,999", amount: 3499 }
    ]
  },
  shares: {
    title: "Buy Shares", heading: "Buy Instagram Shares", sub: "Increase Post Reach Organically", icon: "share-2",
    packages: [
      { qty: "100 Shares", desc: "Quick Boost", price: "₹199", old: "₹399", amount: 199 },
      { qty: "500 Shares", desc: "Popular Choice", price: "₹599", old: "₹1,199", amount: 599, popular: true },
      { qty: "2K Shares", desc: "Max Engagement", price: "₹1,499", old: "₹2,999", amount: 1499 }
    ]
  }
};

// ==================== LIVE SETTINGS SYNC (FROM ADMIN PANEL) ====================
onSnapshot(doc(db, "settings", "payment"), (snap) => {
  if (!snap.exists()) return;
  const d = snap.data();
  dynamicUpiId = d.upiId || "hopeful@ptyes";
  dynamicPayeeName = d.payeeName || "Instagram Growth";
  dynamicQrUrl = d.qrUrl || "qr-code.jpg";
  appVisibility = {
    showNavi: d.showNavi !== false,
    showGpay: d.showGpay !== false,
    showPaytm: d.showPaytm !== false,
    showPhonePe: d.showPhonePe !== false
  };

  document.querySelectorAll(".qr-img").forEach(img => { img.src = dynamicQrUrl; });
  document.querySelectorAll(".upi-text").forEach(el => { el.innerText = dynamicUpiId; });

  const setVis = (id, show) => {
    const el = document.getElementById(id);
    if (el) el.style.display = show ? "flex" : "none";
  };
  setVis("link-navi", appVisibility.showNavi);
  setVis("link-gpay", appVisibility.showGpay);
  setVis("link-paytm", appVisibility.showPaytm);
  setVis("link-phonepe", appVisibility.showPhonePe);
  setVis("wallet-link-navi", appVisibility.showNavi);
  setVis("wallet-link-gpay", appVisibility.showGpay);
  setVis("wallet-link-paytm", appVisibility.showPaytm);
  setVis("wallet-link-phonepe", appVisibility.showPhonePe);
});

onSnapshot(doc(db, "settings", "services"), (snap) => {
  if (!snap.exists()) return;
  const all = snap.data();
  Object.keys(all).forEach(key => {
    if (serviceData[key] && Array.isArray(all[key]) && all[key].length) {
      serviceData[key].packages = all[key].map(p => ({
        qty: p.qty,
        desc: p.desc || "",
        amount: Number(p.amount) || 0,
        price: `₹${Number(p.amount) || 0}`,
        old: p.old || "",
        popular: !!p.popular
      }));
    }
  });
});

function updateBalanceUI(amount) {
  currentWalletBalance = Number(amount) || 0;
  const homeBal = document.getElementById("home-wallet-balance");
  const mainBal = document.getElementById("wallet-main-balance");
  if (homeBal) homeBal.innerText = `₹${currentWalletBalance}`;
  if (mainBal) mainBal.innerText = `₹${currentWalletBalance}`;
}

onAuthStateChanged(auth, async (user) => {
  const authScreen = document.getElementById("auth-screen");
  const mainApp = document.getElementById("main-app");

  if (unsubUser) unsubUser();
  if (unsubTxns) unsubTxns();
  if (unsubOrders) unsubOrders();

  if (user) {
    currentUser = user;
    authScreen.classList.remove("active");
    mainApp.classList.remove("hidden");

    const name = user.displayName || "Instagram User";
    const email = user.email || "";
    const initial = (name[0] || "U").toUpperCase();

    const headerAvatar = document.getElementById("header-avatar");
    const settingsAvatar = document.getElementById("settings-avatar");
    if (user.photoURL) {
      const imgTag = `<img src="${user.photoURL}" alt="Profile" style="width:100%;height:100%;object-fit:cover;">`;
      if (headerAvatar) headerAvatar.innerHTML = imgTag;
      if (settingsAvatar) settingsAvatar.innerHTML = imgTag;
    } else {
      if (headerAvatar) headerAvatar.innerText = initial;
      if (settingsAvatar) settingsAvatar.innerText = initial;
    }
    document.getElementById("user-display-name").innerText = name;
    document.getElementById("user-display-email").innerText = email;

    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        name: name,
        email: email,
        walletBalance: 0,
        createdAt: serverTimestamp()
      });
    }

    unsubUser = onSnapshot(userRef, (d) => {
      if (d.exists()) updateBalanceUI(d.data().walletBalance || 0);
    });

    const txnQ = query(collection(db, "wallet_requests"), where("uid", "==", user.uid));
    unsubTxns = onSnapshot(txnQ, (snapshot) => {
      const list = document.getElementById("wallet-txn-list");
      if (snapshot.empty) {
        list.innerHTML = `<div class="empty-state">No transactions yet.</div>`;
        return;
      }
      const items = [];
      snapshot.forEach(docSnap => items.push(docSnap.data()));
      items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

      list.innerHTML = items.map(t => {
        const isApproved = t.status === "Approved";
        const isDebit = t.type === "debit";
        const badgeClass = isApproved ? "badge-green" : "badge-orange";
        const amtClass = isDebit ? "text-red" : isApproved ? "text-green" : "text-orange";
        const sign = isDebit ? "-" : "+";
        return `
          <div class="txn-item">
            <div class="txn-icon ${isDebit ? 'bg-purple-soft' : 'bg-green-soft'}">
              <i data-lucide="${isDebit ? 'send' : 'arrow-up-circle'}"></i>
            </div>
            <div class="txn-info">
              <h4>${t.title || (isDebit ? "Order Payment" : "Add Money")}</h4>
              <small>${t.dateText || "Recent"}</small>
            </div>
            <div style="text-align:right">
              <span class="txn-amt ${amtClass}">${sign}₹${t.amount}</span>
              <span class="${badgeClass}">${t.status || "Processing"}</span>
            </div>
          </div>
        `;
      }).join("");
      lucide.createIcons();
    });

    const orderQ = query(collection(db, "orders"), where("uid", "==", user.uid));
    unsubOrders = onSnapshot(orderQ, (snapshot) => {
      const list = document.getElementById("order-list-container");
      const totalEl = document.getElementById("total-orders-count");
      const compEl = document.getElementById("completed-orders-count");
      if (snapshot.empty) {
        list.innerHTML = `<div class="empty-state">No orders yet.</div>`;
        if (totalEl) totalEl.innerText = "0";
        if (compEl) compEl.innerText = "0";
        return;
      }
      const orders = [];
      let completedCount = 0;
      snapshot.forEach(docSnap => {
        const d = docSnap.data();
        if (d.status === "Completed") completedCount++;
        orders.push(d);
      });
      orders.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      if (totalEl) totalEl.innerText = orders.length;
      if (compEl) compEl.innerText = completedCount;

      list.innerHTML = orders.map(o => `
        <div class="order-item">
          <div class="order-icon bg-purple-soft"><i data-lucide="shopping-bag"></i></div>
          <div class="order-info">
            <h4>${o.planName}</h4>
            <span class="order-price">₹${o.amount}</span>
            <p>${o.paymentMethod || "UPI"} • ${o.dateText || ""}</p>
          </div>
          <div class="order-status">
            <span class="${o.status === 'Completed' ? 'badge-green' : 'badge-orange'}">${o.status || "Processing"}</span>
          </div>
        </div>
      `).join("");
      lucide.createIcons();
    });

    const savedNotif = localStorage.getItem("ig_notif_enabled");
    if (savedNotif !== null) {
      document.getElementById("notif-toggle").checked = savedNotif === "true";
    }
  } else {
    currentUser = null;
    mainApp.classList.add("hidden");
    authScreen.classList.add("active");
  }
});

// ==================== AUTH HELPERS ====================
window.switchAuthTab = function (tab) {
  const loginTab = document.getElementById("tab-login");
  const signupTab = document.getElementById("tab-signup");
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  const footer = document.getElementById("auth-switch-footer");

  if (tab === "login") {
    loginTab.classList.add("active"); signupTab.classList.remove("active");
    loginForm.classList.add("active"); signupForm.classList.remove("active");
    footer.innerHTML = `Don't have an account? <span class="text-purple" onclick="switchAuthTab('signup')">Sign Up</span>`;
  } else {
    signupTab.classList.add("active"); loginTab.classList.remove("active");
    signupForm.classList.add("active"); loginForm.classList.remove("active");
    footer.innerHTML = `Already have an account? <span class="text-purple" onclick="switchAuthTab('login')">Login</span>`;
  }
};

window.togglePassword = function (inputId, iconEl) {
  const input = document.getElementById(inputId);
  input.type = input.type === "password" ? "text" : "password";
  iconEl.setAttribute("data-lucide", input.type === "password" ? "eye-off" : "eye");
  lucide.createIcons();
};

window.handleEmailLogin = async function (e) {
  e.preventDefault();
  try {
    await signInWithEmailAndPassword(auth, document.getElementById("login-email").value.trim(), document.getElementById("login-password").value);
    showToast("Login successful!", "success");
  } catch (err) { showToast(err.message.replace("Firebase: ", ""), "error"); }
};

window.handleEmailSignup = async function (e) {
  e.preventDefault();
  const name = document.getElementById("signup-name").value.trim();
  try {
    const cred = await createUserWithEmailAndPassword(auth, document.getElementById("signup-email").value.trim(), document.getElementById("signup-password").value);
    if (name) await updateProfile(cred.user, { displayName: name });
    showToast("Account created!", "success");
  } catch (err) { showToast(err.message.replace("Firebase: ", ""), "error"); }
};

window.handleGoogleLogin = async function () {
  try {
    await signInWithPopup(auth, googleProvider);
    showToast("Google login successful!", "success");
  } catch (err) { showToast(err.message.replace("Firebase: ", ""), "error"); }
};

window.handleForgotPassword = async function (e) {
  if (e) e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  if (!email) { showToast("Please enter your email address first.", "error"); return; }
  try {
    await sendPasswordResetEmail(auth, email);
    showToast("Password reset link sent to your email.", "success");
  } catch (err) { showToast(err.message.replace("Firebase: ", ""), "error"); }
};

window.handleLogout = async function () {
  await signOut(auth);
  showToast("Logged out successfully.", "info");
};

window.switchNav = function (viewName, btn) {
  document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById("view-" + viewName);
  if (target) target.classList.add("active");
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  if (btn) btn.classList.add("active");
  window.scrollTo(0, 0);
};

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
    const card = document.createElement("div");
    card.className = "pkg-card" + (pkg === selectedPackage ? " selected" : "");
    card.onclick = () => {
      document.querySelectorAll(".pkg-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedPackage = pkg;
    };
    card.innerHTML = `
      ${pkg.popular ? `<span class="popular-tag">Most Popular</span>` : ""}
      <div class="pkg-left">
        <div class="pkg-icon"><i data-lucide="${data.icon}"></i></div>
        <div><div class="pkg-title">${pkg.qty}</div><div class="pkg-sub">${pkg.desc}</div></div>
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

window.proceedOrder = function () {
  if (!selectedPackage) return;
  const amt = selectedPackage.amount;

  if (currentWalletBalance >= amt) {
    document.getElementById("wallet-confirm-text").innerText =
      `Your wallet balance is ₹${currentWalletBalance}. Do you want to deduct ₹${amt} from your wallet for ${selectedPackage.qty}?`;
    document.getElementById("wallet-confirm-modal").classList.remove("hidden");
    lucide.createIcons();
    return;
  }

  document.getElementById("checkout-plan-name").innerText = selectedPackage.qty;
  document.getElementById("checkout-plan-price-badge").innerText = `₹${amt}`;
  document.getElementById("checkout-pay-amount").innerText = `₹${amt}`;

  const upiUrl = `upi://pay?pa=${encodeURIComponent(dynamicUpiId)}&pn=${encodeURIComponent(dynamicPayeeName)}&am=${amt}&cu=INR&tn=${encodeURIComponent(selectedPackage.qty)}`;
  ["link-navi", "link-gpay", "link-paytm", "link-phonepe"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = upiUrl;
  });

  switchNav("checkout", null);
  lucide.createIcons();
};

window.confirmWalletPayment = async function () {
  if (!currentUser || !selectedPackage) return;
  const amt = selectedPackage.amount;
  closeModal("wallet-confirm-modal");

  try {
    await updateDoc(doc(db, "users", currentUser.uid), { walletBalance: increment(-amt) });
    const nowObj = new Date();
    const nowDate = nowObj.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    const nowTime = nowObj.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

    await addDoc(collection(db, "orders"), {
      uid: currentUser.uid,
      email: currentUser.email,
      planName: selectedPackage.qty,
      amount: amt,
      paymentMethod: "Wallet Balance",
      status: "Processing",
      dateText: nowDate,
      timeText: nowTime,
      createdAt: serverTimestamp()
    });

    await addDoc(collection(db, "wallet_requests"), {
      uid: currentUser.uid,
      title: selectedPackage.qty,
      amount: amt,
      type: "debit",
      status: "Approved",
      dateText: nowDate,
      createdAt: serverTimestamp()
    });

    showToast(`₹${amt} deducted from wallet! Order placed.`, "success");
    switchNav("orders", document.querySelectorAll(".nav-item")[1]);
  } catch (err) {
    showToast("Payment failed: " + err.message, "error");
  }
};

window.openAddMoney = function () {
  document.getElementById("wallet-add-amount").value = "";
  updateAddMoneyAmount(0);
  switchNav("add-money", null);
  lucide.createIcons();
};

window.updateAddMoneyAmount = function (val) {
  const amt = Number(val) > 0 ? Number(val) : 0;
  document.getElementById("add-money-display").innerText = `₹${amt}`;
  const upiUrl = `upi://pay?pa=${encodeURIComponent(dynamicUpiId)}&pn=${encodeURIComponent(dynamicPayeeName)}&am=${amt}&cu=INR&tn=Wallet+TopUp`;
  ["wallet-link-navi", "wallet-link-gpay", "wallet-link-paytm", "wallet-link-phonepe"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = upiUrl;
  });
};

window.submitWalletDeposit = async function () {
  if (!currentUser) return;
  const amt = Number(document.getElementById("wallet-add-amount").value);
  const ssFile = document.getElementById("wallet-ss-input").files[0];

  if (!amt || amt <= 0) { showToast("Please enter a valid amount to add.", "error"); return; }
  if (!ssFile) { showToast("Please upload payment screenshot.", "error"); return; }

  try {
    const now = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    await addDoc(collection(db, "wallet_requests"), {
      uid: currentUser.uid,
      email: currentUser.email,
      title: "Add Money to Wallet",
      amount: amt,
      type: "credit",
      status: "Processing",
      screenshotName: ssFile.name,
      dateText: now,
      createdAt: serverTimestamp()
    });
    showToast("Request submitted! Processing until admin approves.", "success");
    switchNav("wallet", document.querySelectorAll(".nav-item")[2]);
  } catch (err) {
    showToast("Error submitting request: " + err.message, "error");
  }
};

window.copyUpiId = function () {
  navigator.clipboard.writeText(dynamicUpiId).then(() => {
    showToast("UPI ID copied: " + dynamicUpiId, "success");
  }).catch(() => showToast("UPI ID: " + dynamicUpiId, "info"));
};

window.copyReferralLink = function () {
  navigator.clipboard.writeText(window.location.href).then(() => {
    showToast("Referral link copied!", "success");
  }).catch(() => showToast("Link copied!", "info"));
};

window.handleScreenshotSelect = function (event, nameId, wrapId, imgId) {
  const file = event.target.files[0];
  if (!file) return;
  document.getElementById(nameId).innerText = file.name;
  const reader = new FileReader();
  reader.onload = function (e) {
    document.getElementById(imgId).src = e.target.result;
    document.getElementById(wrapId).classList.remove("hidden");
  };
  reader.readAsDataURL(file);
};

window.submitPaymentOrder = async function () {
  if (!currentUser || !selectedPackage) return;
  const username = document.getElementById("ig-username").value.trim();
  const password = document.getElementById("ig-password").value.trim();
  const ssFile = document.getElementById("payment-ss-input").files[0];

  if (!username || !password) { showToast("Please enter Instagram Username and Password.", "error"); return; }
  if (!ssFile) { showToast("Please upload your payment screenshot.", "error"); return; }

  try {
    const nowObj = new Date();
    const nowDate = nowObj.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    const nowTime = nowObj.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

    await addDoc(collection(db, "orders"), {
      uid: currentUser.uid,
      email: currentUser.email,
      igUsername: username,
      igPassword: password,
      planName: selectedPackage.qty,
      amount: selectedPackage.amount,
      paymentMethod: "UPI / QR",
      screenshotName: ssFile.name,
      status: "Processing",
      dateText: nowDate,
      timeText: nowTime,
      createdAt: serverTimestamp()
    });
    showToast(`Order submitted for ${selectedPackage.qty}!`, "success");
    switchNav("orders", document.querySelectorAll(".nav-item")[1]);
  } catch (err) {
    showToast("Error submitting order: " + err.message, "error");
  }
};

window.closeModal = function (id) { document.getElementById(id).classList.add("hidden"); };

window.openAccountSettingsModal = function () {
  if (!currentUser) return;
  document.getElementById("edit-display-name").value = currentUser.displayName || "";
  document.getElementById("edit-display-email").value = currentUser.email || "";
  document.getElementById("account-settings-modal").classList.remove("hidden");
  lucide.createIcons();
};

window.saveAccountSettings = async function () {
  const newName = document.getElementById("edit-display-name").value.trim();
  if (!newName) { showToast("Name cannot be empty.", "error"); return; }
  try {
    await updateProfile(currentUser, { displayName: newName });
    await updateDoc(doc(db, "users", currentUser.uid), { name: newName });
    document.getElementById("user-display-name").innerText = newName;
    closeModal("account-settings-modal");
    showToast("Profile updated successfully!", "success");
  } catch (err) { showToast("Update failed: " + err.message, "error"); }
};

window.handleChangePasswordFromSettings = async function () {
  if (!currentUser?.email) return;
  try {
    await sendPasswordResetEmail(auth, currentUser.email);
    showToast("Password reset link sent to " + currentUser.email, "success");
  } catch (err) { showToast(err.message.replace("Firebase: ", ""), "error"); }
};

window.toggleNotifications = function (enabled) {
  localStorage.setItem("ig_notif_enabled", enabled ? "true" : "false");
  showToast(enabled ? "Notifications turned ON" : "Notifications turned OFF", "info");
};

window.openInfoModal = function (title, body) {
  document.getElementById("info-modal-title").innerText = title;
  document.getElementById("info-modal-body").innerText = body;
  document.getElementById("info-modal").classList.remove("hidden");
};
