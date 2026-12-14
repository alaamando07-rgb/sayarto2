// ==========================================
// 1. إدارة المظهر الفاتح والداكن + اللوغو + تكبير الصور
// ==========================================
function applySavedTheme() {
    const savedTheme = localStorage.getItem("sb_theme") || "dark";
    const html = document.documentElement;
    if (savedTheme === "dark") {
        html.classList.add("dark");
    } else {
        html.classList.remove("dark");
    }
    updateThemeIcons(savedTheme);
}

function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.toggle("dark");
    const newTheme = isDark ? "dark" : "light";
    localStorage.setItem("sb_theme", newTheme);
    updateThemeIcons(newTheme);
}

function updateThemeIcons(theme) {
    ["themeIcon", "themeIcon2"].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.className = theme === "dark" ? "fa-solid fa-sun text-amber-400" : "fa-solid fa-moon";
        }
    });
}

function applySiteLogos() {
    const db = getDB();
    const customLogo = db.settings && db.settings.siteLogo ? db.settings.siteLogo : "";
    const logoIds = ["brandLogoImg", "footerLogoImg", "indexLoginLogoImg", "indexDashLogoImg", "cmsLogoPreview"];
    logoIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (customLogo) {
            el.src = customLogo;
            el.classList.remove("hidden");
            if (id === "brandLogoImg") {
                document.getElementById("brandLogoFallback")?.classList.add("hidden");
            }
        } else {
            el.src = "sayarto123.png";
        }
    });
}

function handleLogoError(imgEl) {
    const altSrc = imgEl.getAttribute("data-alt-src");
    if (!imgEl.dataset.triedAlt && altSrc) {
        imgEl.dataset.triedAlt = "1";
        imgEl.src = altSrc;
        return;
    }
    imgEl.classList.add("hidden");
    const fallback = document.getElementById("brandLogoFallback");
    if (fallback) fallback.classList.remove("hidden");
}

function enforceDigitsOnly(inputEl) {
    if (!inputEl) return;
    inputEl.value = inputEl.value.replace(/[^\d]/g, "");
}

function togglePasswordVisibility(inputId, iconId) {
    const inp = document.getElementById(inputId);
    const ico = document.getElementById(iconId);
    if (!inp) return;
    if (inp.type === "password") {
        inp.type = "text";
        if (ico) ico.className = "fa-regular fa-eye-slash text-[#c94717]";
    } else {
        inp.type = "password";
        if (ico) ico.className = "fa-regular fa-eye";
    }
}

function openImageLightbox(src) {
    if (!src) return;
    const modal = document.getElementById("imageLightboxModal");
    const img = document.getElementById("lightboxPreviewImg");
    if (modal && img) {
        img.src = src;
        modal.classList.remove("hidden");
    }
}

function updateCharCounter(textareaId, counterId, maxLen) {
    const ta = document.getElementById(textareaId);
    const cnt = document.getElementById(counterId);
    if (!ta || !cnt) return;
    cnt.innerText = `${ta.value.length} / ${maxLen}`;
}

applySavedTheme();

// ==========================================
// 2. قاعدة البيانات والتهيئة النظيفة
// ==========================================
const ALL_SUPERVISOR_PERMS = {
    req_view: true,
    req_approve: true,
    req_reject: true,
    act_view: true,
    act_edit: true,
    act_laqta: true,
    act_sold: true,
    act_hide: true,
    act_delete: true,
    dir_add: true,
    fields_manage: true,
    promo_view: true,
    promo_manage: true,
    promo_pricing: true,
    stats_views: true,
    users_view: true,
    users_manage: true,
    cms_manage: true,
    audit_view: true
};

const defaultData = {
    realViews: 0,
    uniqueDeviceIds: [],
    guestSessions: [],
    purchaseRequests: [],
    settings: {
        siteLogo: "",
        footerTagline: "المنصة السورية الرائدة للربط المباشر بين البائع والمشتري في قطاع السيارات والعقارات تحت إشراف إداري كامل.",
        carsPurchaseWhatsapp: "",
        realestatePurchaseWhatsapp: "",
        whatsappNumbers: [],
        socialLinks: [],
        shamcashAccount: "",
        shamcashQrImage: "",
        paymentMethods: [
            { id: "shamcash", name: "شام كاش", note: "" },
            { id: "cash", name: "كاش", note: "" }
        ],
        repeatExtraPrice: 5,
        globalStripSpeedSec: 18,
        commissionText: "$5",
        publishNote: "",
        listingFeeTiers: [
            { id: 1, label: "يوم واحد", days: 1, price: 3 },
            { id: 2, label: "3 أيام", days: 3, price: 7 },
            { id: 3, label: "أسبوع", days: 7, price: 15 }
        ],
        governorates: [
            { id: "gov_homs", name: "حمص", code: "HO", seq: 0 }
        ],
        professionsTree: {
            cars: [],
            realestate: []
        },
        heroMedia: {
            carsType: "image",
            carsUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1100&q=85",
            realType: "image",
            realUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1100&q=85"
        },
        promoPackages: [],
        searchFilters: {
            cars: [],
            realestate: []
        }
    },
    indexs: [
        {
            id: 1,
            name: "علاء (مدير أساسي)",
            username: "alaa",
            pass: "123",
            isSuper: true,
            roleMode: "full",
            createdBy: "النظام",
            lastLogin: "-",
            status: "active",
            perms: { ...ALL_SUPERVISOR_PERMS }
        }
    ],
    users: [],
    promoBanners: [],
    promoOrders: [],
    listings: [],
    services: [],
    tips: [],
    indexNotifications: [],
    userNotifications: [],
    auditLogs: []
};

function generateStructuredListingCode(db, category, govId) {
    const prefixCat = category === "realestate" ? "B" : "S";
    const govs = db.settings.governorates || [];
    const gov = govs.find(g => String(g.id) === String(govId)) || govs[0] || { code: "GEN", seq: 0 };
    const cleanGovCode = String(gov.code || "GEN").toUpperCase().replace(/[^A-Z]/g, "") || "GEN";
    gov.seq = Number(gov.seq || 0) + 1;
    const paddedNum = String(gov.seq).padStart(4, "0");
    return `${prefixCat}${cleanGovCode}${paddedNum}`;
}

function getDB() {
    let raw = localStorage.getItem("sayarto_bayto_v8_clean");
    if (!raw) {
        localStorage.setItem("sayarto_bayto_v8_clean", JSON.stringify(defaultData));
        return JSON.parse(JSON.stringify(defaultData));
    }
    const db = JSON.parse(raw);
    const mergedSettings = {
        ...defaultData.settings,
        ...(db.settings || {}),
        whatsappNumbers: (db.settings && Array.isArray(db.settings.whatsappNumbers)) ? db.settings.whatsappNumbers : [],
        socialLinks: (db.settings && Array.isArray(db.settings.socialLinks)) ? db.settings.socialLinks : [],
        paymentMethods: (db.settings && Array.isArray(db.settings.paymentMethods) && db.settings.paymentMethods.length)
            ? db.settings.paymentMethods
            : defaultData.settings.paymentMethods,
        listingFeeTiers: (db.settings && Array.isArray(db.settings.listingFeeTiers))
            ? db.settings.listingFeeTiers
            : defaultData.settings.listingFeeTiers,
        governorates: (db.settings && Array.isArray(db.settings.governorates))
            ? db.settings.governorates
            : defaultData.settings.governorates,
        professionsTree: {
            cars: (db.settings && db.settings.professionsTree && Array.isArray(db.settings.professionsTree.cars))
                ? db.settings.professionsTree.cars
                : [],
            realestate: (db.settings && db.settings.professionsTree && Array.isArray(db.settings.professionsTree.realestate))
                ? db.settings.professionsTree.realestate
                : []
        },
        heroMedia: {
            ...defaultData.settings.heroMedia,
            ...((db.settings && db.settings.heroMedia) || {})
        },
        promoPackages: (db.settings && Array.isArray(db.settings.promoPackages)) ? db.settings.promoPackages : [],
        searchFilters: {
            cars: (db.settings && db.settings.searchFilters && Array.isArray(db.settings.searchFilters.cars))
                ? db.settings.searchFilters.cars
                : [],
            realestate: (db.settings && db.settings.searchFilters && Array.isArray(db.settings.searchFilters.realestate))
                ? db.settings.searchFilters.realestate
                : []
        }
    };

    ["cars", "realestate"].forEach(market => {
        mergedSettings.professionsTree[market] = (mergedSettings.professionsTree[market] || []).map((parent, pi) => ({
            ...parent,
            id: parent.id || `p_${market}_${pi}`,
            children: (parent.children || []).map((child, ci) => {
                if (typeof child === "string") return { id: `c_${parent.id || pi}_${ci}`, name: child, children: [] };
                return { ...child, id: child.id || `c_${parent.id || pi}_${ci}`, name: child.name || "", children: Array.isArray(child.children) ? child.children : [] };
            })
        }));
    });

    const listingsWithCodes = (db.listings || []).map((item, i) => ({
        ...item,
        code: item.code || `SGEN${String(i + 1).padStart(4, "0")}`,
        publishMode: item.publishMode || "commission",
        hiddenFromUsers: Boolean(item.hiddenFromUsers),
        customFields: item.customFields || {}
    }));

    const indexsMigrated = (db.indexs && db.indexs.length ? db.indexs : defaultData.indexs).map(a => ({
        ...a,
        roleMode: a.isSuper ? "full" : (a.roleMode || "partial"),
        perms: a.isSuper ? { ...ALL_SUPERVISOR_PERMS } : { ...(a.perms || {}) }
    }));

    return {
        ...JSON.parse(JSON.stringify(defaultData)),
        ...db,
        listings: listingsWithCodes,
        services: (db.services || []).map(s => {
            if (!s.childCategory && s.subSpecialty) {
                return { ...s, childCategory: s.subSpecialty, subSpecialty: "" };
            }
            return s;
        }),
        indexs: indexsMigrated,
        purchaseRequests: db.purchaseRequests || [],
        settings: mergedSettings
    };
}

function saveDB(db) {
    try {
        localStorage.setItem("sayarto_bayto_v8_clean", JSON.stringify(db));
    } catch (e) {
        console.warn("localStorage limit reached:", e);
    }
    try {
        const ref = (typeof CLOUD_DOC_REF !== "undefined" && CLOUD_DOC_REF)
            ? CLOUD_DOC_REF
            : ((typeof firestoreDB !== "undefined" && firestoreDB)
                ? firestoreDB.collection("sayarto2_store").doc("main_db")
                : null);
        if (ref) {
            ref.set(JSON.parse(JSON.stringify(db))).catch(err => {
                console.error("Firestore save error:", err);
            });
        }
    } catch (err) {
        console.error("Cloud sync error:", err);
    }
}

function nowStamp() {
    return new Date().toLocaleString("ar-SY");
}

function addAuditLog(db, actorName, actionText, details = "") {
    db.auditLogs.unshift({
        id: Date.now() + Math.random(),
        actor: actorName,
        action: actionText,
        details,
        time: nowStamp()
    });
    if (db.auditLogs.length > 500) db.auditLogs.pop();
}

function pushindexNotification(db, message, targetTab, targetSubTab = "") {
    db.indexNotifications.unshift({
        id: Date.now() + Math.random(),
        message,
        targetTab,
        targetSubTab,
        time: nowStamp(),
        read: false
    });
}

function pushUserNotification(db, targetUsername, message, categoryType = "cars") {
    db.userNotifications.unshift({
        id: Date.now() + Math.random(),
        targetUsername,
        message,
        categoryType,
        time: nowStamp(),
        readBy: []
    });
}

function trackRealVisitAndDevice() {
    const db = getDB();
    let deviceId = localStorage.getItem("sb_device_uuid");
    if (!deviceId) {
        deviceId = "DEV-" + Math.random().toString(36).substring(2, 10).toUpperCase() + "-" + Date.now().toString(36).toUpperCase();
        localStorage.setItem("sb_device_uuid", deviceId);
    }

    const sessionCounted = sessionStorage.getItem("sb_visit_counted");
    if (!sessionCounted) {
        db.realViews = Number(db.realViews || 0) + 1;
        sessionStorage.setItem("sb_visit_counted", "1");
    }

    if (!db.uniqueDeviceIds.includes(deviceId)) {
        db.uniqueDeviceIds.push(deviceId);
    }

    const currentUser = getActiveUserSession();
    if (!currentUser) {
        const existingGuest = db.guestSessions.find(g => g.deviceId === deviceId);
        if (existingGuest) {
            existingGuest.lastSeen = nowStamp();
            existingGuest.visitsCount = (existingGuest.visitsCount || 1) + (!sessionCounted ? 1 : 0);
        } else {
            db.guestSessions.push({
                deviceId,
                platform: navigator.platform || "جهاز ويب",
                firstSeen: nowStamp(),
                lastSeen: nowStamp(),
                visitsCount: 1
            });
        }
    }

    saveDB(db);
}

function handleFileToDataUrl(input, targetInputId) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        const target = document.getElementById(targetInputId);
        if (target) target.value = reader.result;
    };
    reader.readAsDataURL(file);
}

function handleMediaFileUpload(input, targetInputId, typeSelectId) {
    const file = input.files && input.files[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|ogg|mov)$/i.test(file.name);
    const typeSelect = document.getElementById(typeSelectId);
    if (typeSelect) typeSelect.value = isVideo ? "video" : "image";

    const reader = new FileReader();
    reader.onload = () => {
        const target = document.getElementById(targetInputId);
        if (target) target.value = reader.result;
    };
    reader.readAsDataURL(file);
}

// ==========================================
// 3. إدارة رفع الصور المتعددة (1 إلى 10 صور)
// ==========================================
let userListingImages = [];
let userListingCoverhome = 0;

let indexDirectImages = [];
let indexDirectCoverhome = 0;

function readFilesAsDataUrls(fileList, existingArray, maxTotal = 10) {
    const files = Array.from(fileList || []);
    const remaining = maxTotal - existingArray.length;
    if (remaining <= 0) {
        alert("الحد الأقصى المسموح به هو 10 صور فقط.");
        return Promise.resolve(existingArray);
    }
    const slice = files.slice(0, remaining);
    if (files.length > remaining) {
        alert(`تم قبول ${remaining} صور فقط للوصول إلى الحد الأقصى (10 صور).`);
    }
    return Promise.all(slice.map(file => new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
    }))).then(results => {
        results.filter(Boolean).forEach(url => existingArray.push(url));
        return existingArray;
    });
}

function handleUserListingImagesUpload(input) {
    readFilesAsDataUrls(input.files, userListingImages, 10).then(() => {
        input.value = "";
        if (userListingCoverhome >= userListingImages.length) userListingCoverhome = 0;
        renderUserListingImagesPreview();
    });
}

function renderUserListingImagesPreview() {
    const badge = document.getElementById("addImagesCountBadge");
    const grid = document.getElementById("addImagesPreviewGrid");
    if (badge) badge.innerText = `${userListingImages.length} / 10 صور`;
    if (!grid) return;

    grid.innerHTML = userListingImages.map((src, idx) => {
        const isCover = idx === userListingCoverhome;
        return `
            <div class="relative rounded-xl overflow-hidden border-2 ${isCover ? 'border-[#c94717]' : 'border-white/15'} group aspect-square">
                <img src="${src}" onclick="openImageLightbox('${src}')" class="w-full h-full object-cover cursor-zoom-in">
                <button type="button" onclick="setUserListingCover(${idx})" class="absolute bottom-1 right-1 left-1 text-[9px] font-black py-0.5 rounded-md ${isCover ? 'brand-accent-bg' : 'bg-black/70 text-white'}">
                    ${isCover ? 'الواجهة ★' : 'تعيين كواجهة'}
                </button>
                <button type="button" onclick="removeUserListingImage(${idx})" class="absolute top-1 left-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">✕</button>
            </div>
        `;
    }).join("");
}

function setUserListingCover(idx) {
    userListingCoverhome = idx;
    renderUserListingImagesPreview();
}

function removeUserListingImage(idx) {
    userListingImages.splice(idx, 1);
    if (userListingCoverhome >= userListingImages.length) userListingCoverhome = 0;
    renderUserListingImagesPreview();
}

function handleindexDirectImagesUpload(input) {
    readFilesAsDataUrls(input.files, indexDirectImages, 10).then(() => {
        input.value = "";
        if (indexDirectCoverhome >= indexDirectImages.length) indexDirectCoverhome = 0;
        renderindexDirectImagesPreview();
    });
}

function renderindexDirectImagesPreview() {
    const badge = document.getElementById("dirImagesCountBadge");
    const grid = document.getElementById("dirImagesPreviewGrid");
    if (badge) badge.innerText = `${indexDirectImages.length} / 10 صور`;
    if (!grid) return;

    grid.innerHTML = indexDirectImages.map((src, idx) => {
        const isCover = idx === indexDirectCoverhome;
        return `
            <div class="relative rounded-xl overflow-hidden border-2 ${isCover ? 'border-[#c94717]' : 'border-white/15'} aspect-square">
                <img src="${src}" onclick="openImageLightbox('${src}')" class="w-full h-full object-cover cursor-zoom-in">
                <button type="button" onclick="setindexDirectCover(${idx})" class="absolute bottom-1 right-1 left-1 text-[9px] font-black py-0.5 rounded-md ${isCover ? 'brand-accent-bg' : 'bg-black/70 text-white'}">
                    ${isCover ? 'الواجهة ★' : 'تعيين كواجهة'}
                </button>
                <button type="button" onclick="removeindexDirectImage(${idx})" class="absolute top-1 left-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">✕</button>
            </div>
        `;
    }).join("");
}

function setindexDirectCover(idx) {
    indexDirectCoverhome = idx;
    renderindexDirectImagesPreview();
}

function removeindexDirectImage(idx) {
    indexDirectImages.splice(idx, 1);
    if (indexDirectCoverhome >= indexDirectImages.length) indexDirectCoverhome = 0;
    renderindexDirectImagesPreview();
}

// ==========================================
// 4. روابط الإعلانات والعروض + توجيه واتساب الفوري مع الكود
// ==========================================
function buildActionHref(rawValue, fallbackMsg = "") {
    const val = (rawValue || "").trim();
    if (!val) return "";
    const digitsOnly = val.replace(/[^\d]/g, "");
    if (!val.includes("://") && digitsOnly.length >= 6 && /^[\d+\s()-]+$/.test(val)) {
        const txt = fallbackMsg ? `?text=${encodeURIComponent(fallbackMsg)}` : "";
        return `https://wa.me/${digitsOnly}${txt}`;
    }
    if (/^https?:\/\//i.test(val)) return val;
    return "https://" + val;
}

function getindexWhatsappForCategory(db, category) {
    const wa = category === "realestate"
        ? (db.settings.realestatePurchaseWhatsapp || db.settings.whatsappNumbers[1]?.number || db.settings.whatsappNumbers[0]?.number || "")
        : (db.settings.carsPurchaseWhatsapp || db.settings.whatsappNumbers[0]?.number || "");
    return String(wa).replace(/[^\d]/g, "");
}

function getListingShareUrl(item) {
    const base = window.location.href.split("#")[0].split("?")[0];
    return `${base}?listing=${encodeURIComponent(item.code || item.id)}`;
}

function shareOrCopyListingLink(ev, id) {
    if (ev) ev.stopPropagation();
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;
    const shareUrl = getListingShareUrl(item);
    const shareText = `${item.title} (${item.code}) - $${Number(item.price).toLocaleString()}`;

    if (navigator.share) {
        navigator.share({
            title: `SAYARTO & BAYTO | ${item.code}`,
            text: shareText,
            url: shareUrl
        }).catch(() => copyTextFallback(shareUrl));
    } else {
        copyTextFallback(shareUrl);
    }
}

function copyTextFallback(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            alert("تم نسخ رابط العرض المباشر:" + text);
        }).catch(() => prompt("انسخ رابط العرض:", text));
    } else {
        prompt("انسخ رابط العرض:", text);
    }
}

// ==========================================
// 5. واجهة المستخدم + فحص انتهاء الإعلانات الحقيقي + شريط متحرك متكامل
// ==========================================
let currentMarket = "cars";
let currentServicesCat = "cars";
let servicesShowAllMode = true;
let selectedServiceParent = "";
let selectedServiceChild = "";
let selectedServiceGrandchild = "";
let currentTipsCat = "all";
let isSearchPanelOpen = false;
let welcomeToastTimer = null;
let adExpiryTickerInterval = null;

let laqtaSlidehome = 0;
let feeSlidehome = 0;
let laqtaAutoTimer = null;
let feeAutoTimer = null;

document.addEventListener("DOMContentLoaded", () => {
    trackRealVisitAndDevice();
    applySiteLogos();
    if (document.getElementById("heroMediaFrame")) {
        syncExpiredAdsState();
        initUserFrontend();
        
        openListingFromUrlQueryIfPresent();
        adExpiryTickerInterval = setInterval(() => {
            const changed = syncExpiredAdsState();
            if (changed) {
                renderAdRectangleShowcase();
                renderSpotlightCarousels();
                renderListings();
            }
        }, 15000);
    }
    if (document.getElementById("indexLoginScreen")) {
        syncExpiredAdsState();
        checkindexSession();
        adExpiryTickerInterval = setInterval(() => {
            const changed = syncExpiredAdsState();
            if (changed) {
                renderAdRectangleShowcase();
                if (loggedindex) renderindexDashboard();
            }
        }, 15000);
    }
});

window.addEventListener("resize", () => {
    const activeBtn = document.querySelector(".main-nav-item.active");
    if (activeBtn) moveLiquidNavLens(activeBtn);
});

// مزامنة انتهاء الوقت الحقيقي للإعلانات: إيقافها تلقائياً دون حذفها + تنبيه الإدارة عند قرب الانتهاء
function formatListingRemaining(item) {
    if (item.feePaused) return "موقوف";
    const ms = Math.max(0, Number(item.feeExpiresAt || 0) - Date.now());
    const h = Math.floor(ms / 3600000), d = Math.floor(h / 24), remH = h % 24;
    return d ? `${d} يوم و${remH} ساعة` : `${h} ساعة`;
}
function toggleDirectFeeDuration() {
    const el = document.getElementById("dir_feeHours");
    if (el) el.classList.toggle("hidden", document.getElementById("dir_publishMode")?.value !== "fee");
}
function toggleListingFeePause(id) {
    const db = getDB(), item = db.listings.find(x => Number(x.id) === Number(id));
    if (!item || item.publishMode !== "fee") return;
    if (!item.feePaused) {
        item.feeRemainingMs = Math.max(0, Number(item.feeExpiresAt || 0) - Date.now());
        item.feePaused = true;
    } else {
        item.feeExpiresAt = Date.now() + Math.max(0, Number(item.feeRemainingMs || 0));
        item.feePaused = false;
    }
    addAuditLog(db, loggedindex.username, item.feePaused ? "إيقاف مدة عرض" : "استئناف مدة عرض", item.title || item.code);
    saveDB(db); renderindexDashboard();
}
function extendListingFee(id) {
    const hours = Number(prompt("كم ساعة تريد إضافتها إلى مدة العرض؟", "24"));
    if (!Number.isFinite(hours) || hours <= 0) return;
    const db = getDB(), item = db.listings.find(x => Number(x.id) === Number(id));
    if (!item) return;
    if (item.feePaused) item.feeRemainingMs = Number(item.feeRemainingMs || 0) + hours * 3600000;
    else item.feeExpiresAt = Math.max(Date.now(), Number(item.feeExpiresAt || Date.now())) + hours * 3600000;
    item.feeHours = Number(item.feeHours || 0) + hours;
    item.feeExpiringSoonNotified = false;
    addAuditLog(db, loggedindex.username, "تمديد مدة عرض", `${item.title || item.code} • ${hours} ساعة`);
    saveDB(db); renderindexDashboard();
}

function syncExpiredAdsState() {
    const db = getDB();
    const nowMs = Date.now();
    let changed = false;

    (db.listings || []).forEach(item => {
        if (item.status === "pending" || item.status === "rejected" || item.publishMode !== "fee" || !item.feeExpiresAt) return;
        if (item.feePaused) return;
        const remaining = Number(item.feeExpiresAt) - nowMs;
        if (remaining > 0 && remaining <= 24 * 3600000 && !item.feeExpiringSoonNotified) {
            item.feeExpiringSoonNotified = true;
            pushindexNotification(db, `العرض (${item.title || item.code}) سينتهي خلال 24 ساعة.`, "active", "fee");
            changed = true;
        }
        if (remaining <= 0 && item.status !== "expired") {
            item.status = "expired";
            item.expiredAt = nowStamp();
            pushindexNotification(db, `انتهت مدة نشر العرض (${item.title || item.code}) وتم إيقافه.`, "active", "fee");
            addAuditLog(db, "النظام", "انتهاء مدة عرض مدفوع", item.title || item.code);
            changed = true;
        }
    });

    (db.promoBanners || []).forEach(ad => {
        if (ad.pausedByindex) return;
        const startMs = new Date(ad.startedAt || ad.createdAt || nowMs).getTime();
        const durationMs = Number(ad.durationHours || 24) * 3600 * 1000;
        if (isNaN(startMs) || durationMs <= 0) return;

        const remainingMs = (startMs + durationMs) - nowMs;

        // تنبيه الإدارة قبل انتهاء الوقت (ضمن آخر 30 دقيقة)
        if (remainingMs > 0 && remainingMs <= 30 * 60 * 1000 && !ad.expiringSoonNotified) {
            ad.expiringSoonNotified = true;
            pushindexNotification(db, `تنبيه: الإعلان (${ad.title}) أوشك وقته على الانتهاء خلال أقل من 30 دقيقة.`, "promos", "");
            changed = true;
        }

        // عند انتهاء الوقت الحقيقي: يقف الإعلان تلقائياً ولا يُحذف
        if (remainingMs <= 0 && !ad.expiredStopped) {
            ad.expiredStopped = true;
            ad.stoppedAt = nowStamp();
            pushindexNotification(db, `انتهى وقت الإعلان (${ad.title}) وتم إيقافه تلقائياً (يمكنك تجديده أو حذفه أو إبقاؤه متوقفاً).`, "promos", "");
            addAuditLog(db, "النظام", "إيقاف إعلان تلقائياً لانتهاء مدته", ad.title);
            changed = true;
        }
    });

    if (changed) saveDB(db);
    return changed;
}

function getActiveVisibleAds(db) {
    const nowMs = Date.now();
    return (db.promoBanners || []).filter(p => {
        if (p.pausedByindex || p.expiredStopped) return false;
        const startMs = new Date(p.startedAt || p.createdAt || nowMs).getTime();
        const hours = Number(p.durationHours || 720);
        if (isNaN(startMs)) return true;
        return (nowMs - startMs) <= hours * 3600 * 1000;
    });
}

function openListingFromUrlQueryIfPresent() {
    const params = new URLSearchParams(window.location.search);
    const targetParam = params.get("listing");
    if (!targetParam) return;
    const db = getDB();
    const found = (db.listings || []).find(l =>
        String(l.code).toLowerCase() === targetParam.toLowerCase() || String(l.id) === targetParam
    );
    if (found) {
        if (found.category === "realestate" && currentMarket !== "realestate") {
            currentMarket = "realestate";
            setActiveTopNav("realestate");
            renderHeroMedia("realestate");
            populateGovernorateDropdowns();
            renderDynamicSearchFields();
            renderListings();
        }
        setTimeout(() => openDetailsModal(found.id), 200);
    }
}

function getActiveUserSession() {
    try {
        const sess = JSON.parse(localStorage.getItem("sb_active_user_session") || "null");
        if (!sess || !sess.id) return null;
        const db = getDB();
        const found = db.users.find(u => u.id === sess.id && u.status === "active");
        if (!found) {
            localStorage.removeItem("sb_active_user_session");
            return null;
        }
        return found;
    } catch {
        return null;
    }
}

function moveLiquidNavLens(targetBtn) {
    const lens = document.getElementById("liquidNavIndicator");
    const nav = document.getElementById("liquidMainNav");
    if (!lens || !nav || !targetBtn) return;

    const navRect = nav.getBoundingClientRect();
    const btnRect = targetBtn.getBoundingClientRect();
    const rightOffset = navRect.right - btnRect.right;

    lens.style.width = `${btnRect.width}px`;
    lens.style.left = "auto";
    lens.style.right = `${rightOffset}px`;
}

function setActiveTopNav(key) {
    document.querySelectorAll(".main-nav-item").forEach(btn => btn.classList.remove("active"));
    const map = {
        cars: "navCars",
        realestate: "navRealEstate",
        add: "navAdd",
        services: "navServices",
        tips: "navTips"
    };
    const activeBtn = document.getElementById(map[key]);
    if (activeBtn) {
        activeBtn.classList.add("active");
        requestAnimationFrame(() => moveLiquidNavLens(activeBtn));
        setTimeout(() => moveLiquidNavLens(activeBtn), 120);
    }
}

function showWelcomeToastFor5Seconds() {
    const toast = document.getElementById("welcomeToastPopup");
    if (!toast) return;
    if (getActiveUserSession() || sessionStorage.getItem("sb_welcome_dismissed")) {
        toast.classList.add("hidden");
        return;
    }
    toast.classList.remove("hidden");
    clearTimeout(welcomeToastTimer);
    welcomeToastTimer = setTimeout(() => {
        dismissWelcomeToast();
    }, 5000);
}

function dismissWelcomeToast() {
    clearTimeout(welcomeToastTimer);
    sessionStorage.setItem("sb_welcome_dismissed", "1");
    document.getElementById("welcomeToastPopup")?.classList.add("hidden");
}

function renderHeroMedia(market) {
    const db = getDB();
    const hm = db.settings.heroMedia || defaultData.settings.heroMedia;
    const imgEl = document.getElementById("heroShowcaseImg");
    const vidEl = document.getElementById("heroShowcaseVideo");
    if (!imgEl || !vidEl) return;

    const mediaType = market === "cars" ? (hm.carsType || "image") : (hm.realType || "image");
    const mediaUrl = market === "cars"
        ? (hm.carsUrl || defaultData.settings.heroMedia.carsUrl)
        : (hm.realUrl || defaultData.settings.heroMedia.realUrl);

    const isVideoUrl = mediaType === "video" || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(mediaUrl) || mediaUrl.startsWith("data:video/");

    if (isVideoUrl) {
        imgEl.classList.add("hidden");
        vidEl.classList.remove("hidden");
        if (vidEl.src !== mediaUrl) {
            vidEl.src = mediaUrl;
            vidEl.load();
            vidEl.play().catch(() => {});
        }
    } else {
        vidEl.pause();
        vidEl.classList.add("hidden");
        imgEl.classList.remove("hidden");
        imgEl.src = mediaUrl;
    }
}

function populateGovernorateDropdowns() {
    const db = getDB();
    const govs = db.settings.governorates || [];
    const optionsHtml = govs.map(g => `<option value="${escapeAttr(g.id)}" data-name="${escapeAttr(g.name)}">${g.name} (${g.code})</option>`).join("");

    const fltGov = document.getElementById("flt_governorate");
    if (fltGov) {
        fltGov.innerHTML = `<option value="">جميع المحافظات</option>` + govs.map(g => `<option value="${escapeAttr(g.name)}">${g.name}</option>`).join("");
    }

    const addGov = document.getElementById("add_governorate");
    if (addGov) {
        addGov.innerHTML = optionsHtml || `<option value="">اختر المحافظة</option>`;
    }

    const dirGov = document.getElementById("dir_governorate");
    if (dirGov) {
        dirGov.innerHTML = `<option value="">بدون تحديد محافظة</option>` + optionsHtml;
    }

    const usrSrvGov = document.getElementById("usr_srv_gov");
    if (usrSrvGov) {
        usrSrvGov.innerHTML = govs.map(g => `<option value="${escapeAttr(g.name)}">${g.name}</option>`).join("") || `<option value="حمص">حمص</option>`;
    }

    const dirSrvGov = document.getElementById("dir_srv_gov");
    if (dirSrvGov) {
        dirSrvGov.innerHTML = `<option value="">اختر المحافظة</option>` + govs.map(g => `<option value="${escapeAttr(g.name)}">${g.name}</option>`).join("");
    }

    const srvGovFilter = document.getElementById("srv_govFilter");
    if (srvGovFilter) {
        srvGovFilter.innerHTML = `<option value="">كل المحافظات</option>` + govs.map(g => `<option value="${escapeAttr(g.name)}">${g.name}</option>`).join("");
    }
}

function initUserFrontend() {
    const db = getDB();
    applySiteLogos();
    showWelcomeToastFor5Seconds();

    const taglineEl = document.getElementById("footerTaglineDisplay");
    if (taglineEl) taglineEl.innerText = db.settings.footerTagline || defaultData.settings.footerTagline;

    const waListEl = document.getElementById("footerWhatsappList");
    if (waListEl) {
        const waNums = db.settings.whatsappNumbers || [];
        waListEl.innerHTML = waNums.length
            ? waNums.map(w => `
                <a href="https://wa.me/${String(w.number).replace(/[^\d]/g, "")}" target="_blank" class="glass-panel flex items-center justify-between p-3 rounded-2xl hover:border-[#c94717] transition">
                    <span class="font-bold"><i class="fa-brands fa-whatsapp text-emerald-500 text-base ml-1.5"></i> ${w.label}</span>
                    <span class="font-en font-bold opacity-80" dir="ltr">+${w.number}</span>
                </a>
            `).join("")
            : `<div class="text-xs opacity-60">لا توجد أرقام واتساب مضافة بعد.</div>`;
    }

    const socEl = document.getElementById("socialLinksContainer");
    if (socEl) {
        const socials = db.settings.socialLinks || [];
        socEl.innerHTML = socials.length
            ? socials.map(s => `
                <a href="${s.url}" target="_blank" class="nav-pill px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                    <i class="${s.icon || 'fa-solid fa-link text-[#c94717]'}"></i>
                    <span>${s.name}</span>
                </a>
            `).join("")
            : `<div class="text-xs opacity-60">لا توجد روابط مضافة بعد.</div>`;
    }

    setActiveTopNav(currentMarket);
    renderHeroMedia(currentMarket);
    populateGovernorateDropdowns();
    renderDynamicSearchFields();
    renderUserHeaderAccount();
    renderUserNotifications();
    renderAdRectangleShowcase();
    renderListings();
    startSpotlightAutoRotation();
    renderServicesAndTips();
}

function renderUserHeaderAccount() {
    const user = getActiveUserSession();
    const area = document.getElementById("userStatusArea");
    if (!area) return;

    if (user) {
        area.innerHTML = `
            <button onclick="openUserProfileModal()" class="login-cta-btn nav-pill active px-3 sm:px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                <i class="fa-solid fa-user-check"></i>
                <span class="max-w-[95px] sm:max-w-none truncate">${user.firstName} ${user.lastName}</span>
            </button>
        `;
    } else {
        area.innerHTML = `
            <button onclick="openUserAuthModal('login')" class="login-cta-btn nav-pill px-3 sm:px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                <i class="fa-regular fa-user text-[#c94717] transition-transform duration-300"></i>
                <span>تسجيل الدخول</span>
            </button>
        `;
    }
}

function switchMarket(market) {
    currentMarket = market;
    laqtaSlidehome = 0;
    feeSlidehome = 0;
    showSection("home");
    setActiveTopNav(market);

    const filterTitle = document.getElementById("filterBoxTitle");
    if (market === "cars") {
        if (filterTitle) filterTitle.innerText = "محرك البحث والفلترة — قسم السيارات";
        document.getElementById("listingSectionTitle").innerText = "عروض السيارات المضاف حديثاً";
    } else {
        if (filterTitle) filterTitle.innerText = "محرك البحث والفلترة — قسم العقارات";
        document.getElementById("listingSectionTitle").innerText = "عروض العقارات المضاف حديثاً";
    }

    renderHeroMedia(market);
    populateGovernorateDropdowns();
    renderDynamicSearchFields();
    renderListings();
}

// ==========================================
// 6. محرك البحث والفلترة الديناميكي
// ==========================================
function toggleSearchPanel() {
    isSearchPanelOpen = !isSearchPanelOpen;
    const body = document.getElementById("searchCollapsibleBody");
    const chevron = document.getElementById("searchToggleChevron");
    if (body) body.classList.toggle("hidden", !isSearchPanelOpen);
    if (chevron) chevron.style.transform = isSearchPanelOpen ? "rotate(180deg)" : "rotate(0deg)";
}

function renderDynamicSearchFields() {
    const db = getDB();
    const container = document.getElementById("dynamicFiltersContainer");
    const actionsRow = document.getElementById("searchActionsRow");
    if (!container) return;

    const fields = (db.settings.searchFilters && db.settings.searchFilters[currentMarket]) || [];
    if (actionsRow) actionsRow.classList.remove("hidden");

    if (fields.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-2 text-xs opacity-70 font-bold">
                يمكنك البحث بالمحافظة أو السعر (من - إلى) أو بالكود/العنوان الآن، أو إضافة مربعات تفاصيل من لوحة الإدارة.
            </div>
        `;
        return;
    }

    container.innerHTML = fields.map(f => {
        const inputId = `dyn_flt_${f.id}`;
        if (f.type === "select") {
            const opts = (f.options || []).map(opt => `<option value="${escapeAttr(opt)}">${opt}</option>`).join("");
            return `
                <div>
                    <label class="block text-[11px] font-extrabold opacity-75 mb-1">${f.label}</label>
                    <select id="${inputId}" class="glass-input w-full dyn-filter-control" data-filter-id="${f.id}" data-filter-label="${escapeAttr(f.label)}" data-filter-type="select">
                        <option value="">الكل (${f.label})</option>
                        ${opts}
                    </select>
                </div>
            `;
        }
        const inputType = f.type === "number" ? "number" : "text";
        return `
            <div>
                <label class="block text-[11px] font-extrabold opacity-75 mb-1">${f.label}</label>
                <input type="${inputType}" id="${inputId}" placeholder="${escapeAttr(f.placeholder || f.label)}" class="glass-input w-full dyn-filter-control ${f.type === 'number' ? 'font-en' : ''}" data-filter-id="${f.id}" data-filter-label="${escapeAttr(f.label)}" data-filter-type="${f.type}">
            </div>
        `;
    }).join("");
}

function resetFilters() {
    const govEl = document.getElementById("flt_governorate");
    const minEl = document.getElementById("flt_price_min");
    const maxEl = document.getElementById("flt_price_max");
    const qEl = document.getElementById("flt_quick_query");
    if (govEl) govEl.selectedhome = 0;
    if (minEl) minEl.value = "";
    if (maxEl) maxEl.value = "";
    if (qEl) qEl.value = "";

    document.querySelectorAll(".dyn-filter-control").forEach(el => {
        if (el.tagName === "SELECT") el.selectedhome = 0;
        else el.value = "";
    });
    renderListings();
}

function applyFilters() {
    renderListings();
    document.getElementById("mainMarketSection")?.scrollIntoView({ behavior: "smooth" });
}

// ==========================================
// 7. شريط الإعلانات (مثبت واحد بعرض واضح + شريط متحرك متكامل بلا فراغ + تكرار ذكي)
// ==========================================
function distributeAdsSmartly(ads) {
    // عند وجود عدد كبير من الإعلانات (7 أو أكثر) نسمح بتكرار مضاعف، وعند وجود عدد قليل نوزع التكرار الإضافي بالتناوب
    const extraCopies = ads.length >= 7 ? 2 : 1;
    const buckets = ads.map(ad => {
        const userRepeat = Math.max(0, Math.min(5, Number(ad.repeatWeight || 0)));
        return {
            ad,
            remaining: 1 + (userRepeat * extraCopies)
        };
    });

    const distributed = [];
    let added = true;
    while (added) {
        added = false;
        for (let i = 0; i < buckets.length; i++) {
            if (buckets[i].remaining > 0) {
                distributed.push(buckets[i].ad);
                buckets[i].remaining--;
                added = true;
            }
        }
    }
    return distributed;
}

function renderAdItemMarkup(ad, extraClass = "ad-strip-item") {
    const href = buildActionHref(ad.link, ad.desc || ad.title);
    const img = `<img src="${ad.image}" alt="" class="w-full h-full object-cover">`;
    if (href) {
        return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="${extraClass} block">${img}</a>`;
    }
    return `<div class="${extraClass} cursor-default">${img}</div>`;
}

function renderAdRectangleShowcase() {
    const db = getDB();
    const validAds = getActiveVisibleAds(db);

    const showcase = document.getElementById("adRectShowcase");
    const pinnedBox = document.getElementById("pinnedAdBox");
    const rotatingBox = document.getElementById("rotatingAdBox");
    if (!showcase || !pinnedBox || !rotatingBox) return;

    if (validAds.length === 0) {
        showcase.classList.add("hidden");
        return;
    }
    showcase.classList.remove("hidden");

    // إعلان مثبت واحد فقط بمساحة أوضح
    const pinnedAd = validAds.find(a => Number(a.isPinned) === 1) || null;
    const rotatingCandidates = validAds.filter(a => !pinnedAd || a.id !== pinnedAd.id);

    if (pinnedAd) {
        pinnedBox.classList.remove("hidden");
        pinnedBox.innerHTML = renderAdItemMarkup(pinnedAd, "w-full h-[4.5rem] sm:h-[5.5rem] rounded-xl overflow-hidden border-2 border-[#c94717]/85 shadow-md");
    } else {
        pinnedBox.classList.add("hidden");
    }

    const pool = rotatingCandidates.length > 0 ? rotatingCandidates : (pinnedAd ? [pinnedAd] : []);
    const queue = distributeAdsSmartly(pool);
    // تكرار الصف لضمان استمرار الحركة بدون فراغ أبيض على اليسار أو اليمين
    const repeatedQueue = queue.length < 4 ? [...queue, ...queue, ...queue, ...queue] : [...queue, ...queue];
    const stripItems = repeatedQueue.map(ad => renderAdItemMarkup(ad, "ad-strip-item")).join("");

    const speedSec = Math.max(4, Number(db.settings.globalStripSpeedSec || 18));
    rotatingBox.innerHTML = `
        <div class="ad-marquee-viewport" style="--marquee-duration: ${speedSec}s;">
            <div class="ad-marquee-track">
                ${stripItems}
            </div>
        </div>
    `;
}

// ==========================================
// 8. خيارات الدفع + نافذة "ضع إعلانك هنا"
// ==========================================
function populatePaymentMethodSelect(selectEl, db) {
    if (!selectEl) return;
    const methods = (db.settings.paymentMethods && db.settings.paymentMethods.length)
        ? db.settings.paymentMethods
        : defaultData.settings.paymentMethods;
    selectEl.innerHTML = methods.map(m =>
        `<option value="${escapeAttr(m.id)}" data-name="${escapeAttr(m.name)}" data-note="${escapeAttr(m.note || '')}">${m.name}${m.note ? ` (${m.note})` : ""}</option>`
    ).join("");
}

function openPlaceAdModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("ما بتقدر تحجز مساحة إعلانية إلا بعد إنشاء حساب أو تسجيل الدخول أولاً.");
        openUserAuthModal("register");
        return;
    }

    const db = getDB();
    const packages = db.settings.promoPackages || [];
    const sel = document.getElementById("promo_duration");
    sel.innerHTML = packages.length
        ? packages.map(pkg => {
            const title = pkg.label ? `${pkg.label} (${pkg.hours} ساعة)` : `${pkg.hours} ساعة`;
            return `<option value="${pkg.hours}" data-price="${pkg.price}">${title} — $${Number(pkg.price).toLocaleString()}</option>`;
        }).join("")
        : `<option value="24" data-price="0">باقة افتراضية (24 ساعة) — $0</option>`;

    populatePaymentMethodSelect(document.getElementById("promo_paymentMethod"), db);

    const acc = db.settings.shamcashAccount || "";
    document.getElementById("shamcashAccountDisplay").innerText = acc || "حسب إعدادات الإدارة";
    const qrImgEl = document.getElementById("shamcashQrImg");
    qrImgEl.src = db.settings.shamcashQrImage
        ? db.settings.shamcashQrImage
        : (acc ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent("SHAMCASH:" + acc)}` : "");

    document.getElementById("promo_contactName").value = `${user.firstName} ${user.lastName}`;
    document.getElementById("promo_contactPhone").value = String(user.phone || "").replace(/[^\d]/g, "");

    updatePromoPricePreview();
    updatePaymentQrBox();
    document.getElementById("placeAdModal").classList.remove("hidden");
}

function updatePromoPricePreview() {
    const db = getDB();
    const sel = document.getElementById("promo_duration");
    const basePrice = Number(sel?.options[sel.selectedhome]?.getAttribute("data-price") || 0);
    const repeatCount = Math.max(0, Number(document.getElementById("promo_repeat")?.value || 0));
    const extraPerRepeat = Number(db.settings.repeatExtraPrice ?? 5);
    const total = basePrice + (repeatCount * extraPerRepeat);
    document.getElementById("promoCalculatedPrice").innerText = `$${Number(total).toLocaleString()}`;
}

function updatePaymentQrBox() {
    const sel = document.getElementById("promo_paymentMethod");
    const val = (sel?.value || "").toLowerCase();
    const label = (sel?.options[sel.selectedhome]?.getAttribute("data-name") || "").toLowerCase();
    const isSham = val.includes("sham") || label.includes("شام");
    document.getElementById("shamcashQrBox")?.classList.toggle("hidden", !isSham);
}

function submitPaidPromoOrder(e) {
    e.preventDefault();
    const user = getActiveUserSession();
    if (!user) {
        alert("يجب إنشاء حساب أو تسجيل الدخول أولاً.");
        closeModal("placeAdModal");
        openUserAuthModal("register");
        return;
    }

    const desc = document.getElementById("promo_desc").value.trim();
    const image = document.getElementById("promo_imageData").value.trim();
    const contactName = document.getElementById("promo_contactName").value.trim();
    const contactPhone = document.getElementById("promo_contactPhone").value.replace(/[^\d]/g, "").trim();

    if (!desc || !image || !contactName || !contactPhone) {
        alert("يرجى تعبئة جميع الحقول واختيار صورة الإعلان.");
        return;
    }

    const db = getDB();
    const sel = document.getElementById("promo_duration");
    const durationHours = Number(sel.value);
    const repeatCount = Math.max(0, Number(document.getElementById("promo_repeat")?.value || 0));
    const basePrice = Number(sel.options[sel.selectedhome]?.getAttribute("data-price") || 0);
    const extraPerRepeat = Number(db.settings.repeatExtraPrice ?? 5);
    const price = basePrice + (repeatCount * extraPerRepeat);
    const paySel = document.getElementById("promo_paymentMethod");
    const paymentMethod = paySel.options[paySel.selectedhome]?.getAttribute("data-name") || paySel.value;
    const txRef = document.getElementById("promo_txRef").value.trim();
    const targetLink = document.getElementById("promo_targetLink").value.trim();

    const orderId = Date.now();
    db.promoOrders.unshift({
        id: orderId,
        title: desc.slice(0, 60),
        desc,
        image,
        link: targetLink,
        durationHours,
        repeatCount,
        price,
        paymentMethod,
        txRef,
        contactName,
        contactPhone,
        accountUsername: user.username,
        accountName: `${user.firstName} ${user.lastName}`,
        createdBy: user.username,
        createdAt: nowStamp(),
        status: "pending"
    });

    addAuditLog(db, user.username, "طلب إعلان (ضع إعلانك هنا)", `${durationHours}س • تكرار ${repeatCount} • $${price}`);
    pushindexNotification(db, `طلب إعلان جديد من (${contactName})`, "requests", "ads");
    saveDB(db);

    closeModal("placeAdModal");
    e.target.reset();
    document.getElementById("promo_imageData").value = "";

    const waNum = getindexWhatsappForCategory(db, "cars");
    alert(`تم إرسال طلب الإعلان بنجاح.\nرمز طلب الإعلان: AD-${orderId}`);
    if (waNum) {
        const msg = encodeURIComponent(`مرحباً إدارة SAYARTO & BAYTO، تم إرسال طلب إعلان جديد:\n- رمز الطلب: AD-${orderId}\n- المعلن: ${contactName}\n- المدة: ${durationHours} ساعة\n- الإجمالي: $${price}`);
        window.open(`https://wa.me/${waNum}?text=${msg}`, "_blank");
    }
}

// ==========================================
// 9. حساب المستخدم (صفحة منظمة: تفاصيل، نشاط مقسّم، إعلانات، كلمة السر والإشعارات، خروج)
// ==========================================
function openUserAuthModal(tab = "login") {
    switchAuthTab(tab);
    document.getElementById("userAuthModal").classList.remove("hidden");
}

function switchAuthTab(tab) {
    ["login", "register", "forgot"].forEach(t => {
        const btn = document.getElementById("authTab" + t.charAt(0).toUpperCase() + t.slice(1));
        if (btn) btn.classList.toggle("active", t === tab);
    });
    const heading = document.getElementById("authModalHeading");
    const sub = document.getElementById("authModalSub");
    if (heading && sub) {
        if (tab === "login") {
            heading.innerText = "تسجيل الدخول";
            sub.innerText = "أهلاً بعودتك إلى سيارتو وبيتو";
        } else if (tab === "register") {
            heading.innerText = "إنشاء حساب جديد";
            sub.innerText = "انضم مجاناً واستمتع بكافة خدمات المنصة";
        } else {
            heading.innerText = "استعادة كلمة السر";
            sub.innerText = "تواصل مباشر مع الإدارة لاستعادة حسابك";
        }
    }
    document.getElementById("userLoginForm").classList.toggle("hidden", tab !== "login");
    document.getElementById("userRegisterForm").classList.toggle("hidden", tab !== "register");
    document.getElementById("userForgotBox").classList.toggle("hidden", tab !== "forgot");
}

function handleUserRegister(e) {
    e.preventDefault();
    const db = getDB();
    const firstName = document.getElementById("reg_firstName").value.trim();
    const lastName = document.getElementById("reg_lastName").value.trim();
    const username = document.getElementById("reg_username").value.trim();
    const pass = document.getElementById("reg_password").value;
    const phone = document.getElementById("reg_phone").value.replace(/[^\d]/g, "").trim();
    const address = document.getElementById("reg_address").value.trim();

    if (!firstName || !lastName || !username || !pass || !phone || !address) {
        alert("يرجى تعبئة جميع الحقول المطلوبة.");
        return;
    }

    if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        alert("اسم المستخدم مستخدم مسبقاً، يرجى اختيار اسم مستخدم غير مكرر.");
        return;
    }

    const newUser = {
        id: Date.now(),
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        username,
        pass,
        phone,
        address,
        createdAt: nowStamp(),
        lastLogin: nowStamp(),
        status: "active",
        notificationsEnabled: true
    };

    db.users.unshift(newUser);
    addAuditLog(db, username, "إنشاء حساب مستخدم", `${newUser.name} (@${username})`);
    pushindexNotification(db, `تم إنشاء حساب جديد باسم (${newUser.name} - @${username})`, "users", "active");
    saveDB(db);

    localStorage.setItem("sb_active_user_session", JSON.stringify({ id: newUser.id }));
    closeModal("userAuthModal");
    e.target.reset();
    initUserFrontend();
}

function handleUserLogin(e) {
    e.preventDefault();
    const db = getDB();
    const username = document.getElementById("login_username").value.trim();
    const pass = document.getElementById("login_password").value;

    const found = db.users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.pass === pass);
    if (!found) {
        alert("اسم المستخدم أو كلمة السر غير صحيحة.");
        return;
    }
    if (found.status === "suspended") {
        alert("هذا الحساب موقوف من الإدارة ولا يمكن الدخول إليه.");
        return;
    }
    if (found.status === "deleted") {
        alert("هذا الحساب محذوف ولا يمكن الدخول إليه.");
        return;
    }

    const btn = document.getElementById("loginSubmitBtn");
    if (btn) {
        btn.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>تم التحقق • جاري الدخول...</span>`;
        btn.classList.add("bg-emerald-600");
    }

    setTimeout(() => {
        found.lastLogin = nowStamp();
        addAuditLog(db, found.username, "تسجيل دخول مستخدم", found.name);
        saveDB(db);

        localStorage.setItem("sb_active_user_session", JSON.stringify({ id: found.id }));
        if (btn) {
            btn.innerHTML = `<span>دخول إلى حسابي</span><i class="fa-solid fa-arrow-left"></i>`;
            btn.classList.remove("bg-emerald-600");
        }
        closeModal("userAuthModal");
        e.target.reset();
        initUserFrontend();
    }, 350);
}

function sendForgotPasswordWhatsapp() {
    const db = getDB();
    const identifier = document.getElementById("forgot_identifier").value.trim() || "غير محدد";
    const waNum = getindexWhatsappForCategory(db, "cars") || (db.settings.whatsappNumbers[0]?.number || "");

    addAuditLog(db, identifier, "طلب استعادة كلمة السر عبر واتساب", identifier);
    pushindexNotification(db, `طلب استعادة كلمة سر عبر واتساب (${identifier})`, "users", "active");
    saveDB(db);

    if (!waNum) {
        alert("تم تسجيل طلب الاستعادة لدى الإدارة.");
        return;
    }
    const msg = encodeURIComponent(`مرحباً إدارة SAYARTO & BAYTO، نسيت كلمة السر الخاصة بحسابي (${identifier}) وأرغب باستعادتها.`);
    window.open(`https://wa.me/${waNum}?text=${msg}`, "_blank");
}

function switchUserProfileSection(secKey) {
    ["details", "activity", "ads", "security"].forEach(k => {
        document.getElementById(`profTab_${k}`)?.classList.toggle("active", k === secKey);
        document.getElementById(`profSec_${k}`)?.classList.toggle("hidden", k !== secKey);
    });
}

function openUserProfileModal() {
    const user = getActiveUserSession();
    if (!user) {
        openUserAuthModal("login");
        return;
    }
    const db = getDB();
    document.getElementById("profileFullNameHeading").innerText = `${user.firstName} ${user.lastName}`;
    document.getElementById("profileUsernameSub").innerText = `@${user.username} • تاريخ الإنشاء: ${user.createdAt}`;

    document.getElementById("prof_firstName").value = user.firstName;
    document.getElementById("prof_lastName").value = user.lastName;
    document.getElementById("prof_username").value = user.username;
    document.getElementById("prof_phone").value = String(user.phone || "").replace(/[^\d]/g, "");
    document.getElementById("prof_address").value = user.address;

    document.getElementById("prof_newPassword").value = "";
    document.getElementById("prof_confirmPassword").value = "";
    document.getElementById("prof_notifsEnabled").checked = user.notificationsEnabled !== false;

    const myListings = db.listings.filter(l => l.createdBy === user.username || l.ownerUsername === user.username);
    const myServices = (db.services || []).filter(s => s.createdBy === user.username);
    const myTips = (db.tips || []).filter(t => t.createdBy === user.username);
    const myAds = (db.promoOrders || []).filter(o => o.accountUsername === user.username || o.createdBy === user.username);

    const allUserRequests = [
        ...myListings.map(l => ({ title: `${l.title} (${l.code})`, status: l.status || "pending", meta: `$${Number(l.price).toLocaleString()} • عرض` })),
        ...myServices.map(s => ({ title: `${s.name} — ${s.job}`, status: s.status || "pending", meta: `${s.govName || s.city || ""} • مهنة` })),
        ...myTips.map(t => ({ title: t.title, status: t.status || "pending", meta: "نصيحة" })),
        ...myAds.map(o => ({ title: o.title || o.desc, status: o.status || "pending", meta: `${o.durationHours}س • $${Number(o.price).toLocaleString()} • إعلان` }))
    ];

    const pendingItems = allUserRequests.filter(x => !x.status || x.status === "pending");
    const approvedItems = allUserRequests.filter(x => x.status === "approved" || x.status === "sold");
    const rejectedItems = allUserRequests.filter(x => x.status === "rejected");

    document.getElementById("profPendingCount").innerText = pendingItems.length;
    document.getElementById("profApprovedCount").innerText = approvedItems.length;
    document.getElementById("profRejectedCount").innerText = rejectedItems.length;

    const renderReqBucket = (arr, emptyMsg) => arr.length
        ? arr.map(item => `
            <div class="p-2.5 rounded-xl glass-panel-strong border border-white/10 space-y-1">
                <div class="font-black line-clamp-1">${item.title}</div>
                <div class="text-[10px] opacity-65 font-en">${item.meta}</div>
            </div>
        `).join("")
        : `<div class="opacity-60 text-center py-4">${emptyMsg}</div>`;

    document.getElementById("profPendingList").innerHTML = renderReqBucket(pendingItems, "لا توجد طلبات معلقة");
    document.getElementById("profApprovedList").innerHTML = renderReqBucket(approvedItems, "لا توجد طلبات مقبولة");
    document.getElementById("profRejectedList").innerHTML = renderReqBucket(rejectedItems, "لا توجد طلبات مرفوضة");

    // إدارة إعلانات المستخدم
    const adsListEl = document.getElementById("profUserAdsList");
    const activeBannersByUser = (db.promoBanners || []).filter(b => b.createdBy === user.username);
    const combinedAds = [
        ...myAds.map(o => ({
            title: o.desc || o.title,
            stateLabel: o.status === "approved" ? "مقبول / منشور" : (o.status === "rejected" ? "مرفوض" : "قيد المراجعة"),
            stateClass: o.status === "approved" ? "text-emerald-500" : (o.status === "rejected" ? "text-rose-500" : "text-amber-500"),
            meta: `${o.durationHours} ساعة • $${Number(o.price).toLocaleString()} • ${o.createdAt}`
        })),
        ...activeBannersByUser.map(b => {
            const isStopped = Boolean(b.pausedByindex || b.expiredStopped);
            return {
                title: b.title,
                stateLabel: isStopped ? "موقوف" : "منشور ونشط",
                stateClass: isStopped ? "text-amber-500" : "text-emerald-500",
                meta: `${b.durationHours} ساعة • ${b.isPinned ? "مثبت" : "متحرك"}`
            };
        })
    ];

    adsListEl.innerHTML = combinedAds.length
        ? combinedAds.map(ad => `
            <div class="p-3 rounded-2xl glass-panel-strong border border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div class="font-black">${ad.title}</div>
                    <div class="text-[11px] opacity-65 font-en mt-0.5">${ad.meta}</div>
                </div>
                <span class="spec-chip font-black ${ad.stateClass}">${ad.stateLabel}</span>
            </div>
        `).join("")
        : `<div class="opacity-65 text-center py-6">لا توجد إعلانات مسجلة في حسابك بعد.</div>`;

    switchUserProfileSection("details");
    document.getElementById("userProfileModal").classList.remove("hidden");
}

function saveUserProfileDetails(e) {
    e.preventDefault();
    const sessionUser = getActiveUserSession();
    if (!sessionUser) return;
    const db = getDB();
    const idx = db.users.findhome(u => u.id === sessionUser.id);
    if (idx === -1) return;

    const firstName = document.getElementById("prof_firstName").value.trim();
    const lastName = document.getElementById("prof_lastName").value.trim();
    const newUsername = document.getElementById("prof_username").value.trim();
    const phone = document.getElementById("prof_phone").value.replace(/[^\d]/g, "").trim();
    const address = document.getElementById("prof_address").value.trim();

    if (!phone) {
        alert("يرجى إدخال رقم هاتف صحيح.");
        return;
    }

    if (db.users.some(u => u.id !== sessionUser.id && u.username.toLowerCase() === newUsername.toLowerCase())) {
        alert("اسم المستخدم مستخدم من حساب آخر.");
        return;
    }

    db.users[idx] = {
        ...db.users[idx],
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        username: newUsername,
        phone,
        address
    };

    addAuditLog(db, newUsername, "تعديل تفاصيل الحساب", `${firstName} ${lastName}`);
    saveDB(db);
    renderUserHeaderAccount();
    alert("تم حفظ تفاصيل الحساب بنجاح.");
}

function saveUserPasswordAndNotifs(e) {
    e.preventDefault();
    const sessionUser = getActiveUserSession();
    if (!sessionUser) return;
    const db = getDB();
    const idx = db.users.findhome(u => u.id === sessionUser.id);
    if (idx === -1) return;

    const newPass = document.getElementById("prof_newPassword").value;
    const confirmPass = document.getElementById("prof_confirmPassword").value;
    const notifsEnabled = document.getElementById("prof_notifsEnabled").checked;

    if (newPass || confirmPass) {
        if (newPass.length < 3) {
            alert("يرجى إدخال كلمة سر جديدة مناسبة.");
            return;
        }
        if (newPass !== confirmPass) {
            alert("كلمة السر الجديدة وتأكيدها غير متطابقين.");
            return;
        }
        db.users[idx].pass = newPass;
    }

    db.users[idx].notificationsEnabled = notifsEnabled;
    addAuditLog(db, db.users[idx].username, "تحديث كلمة السر أو الإشعارات", `الإشعارات: ${notifsEnabled ? "مفعلة" : "معطلة"}`);
    saveDB(db);

    document.getElementById("prof_newPassword").value = "";
    document.getElementById("prof_confirmPassword").value = "";
    renderUserNotifications();
    alert("تم حفظ الإعدادات بنجاح.");
}

function logoutCurrentUser() {
    const user = getActiveUserSession();
    if (user) {
        const db = getDB();
        addAuditLog(db, user.username, "تسجيل خروج مستخدم", user.name);
        saveDB(db);
    }
    localStorage.removeItem("sb_active_user_session");
    closeModal("userProfileModal");
    initUserFrontend();
}

function toggleUserNotifications() {
    document.getElementById("userNotifDropdown")?.classList.toggle("hidden");
}

function renderUserNotifications() {
    const badge = document.getElementById("userNotifBadge");
    const listEl = document.getElementById("userNotifList");
    if (!badge || !listEl) return;

    const user = getActiveUserSession();
    if (!user) {
        badge.classList.add("hidden");
        listEl.innerHTML = `<div class="opacity-75 text-center py-3 space-y-2"><div>اعمل حساباً لتصلك الإشعارات والعروض فور نزولها.</div><button onclick="openUserAuthModal('register')" class="brand-accent-bg px-3 py-1 rounded-full text-[11px] font-extrabold">إنشاء حساب</button></div>`;
        return;
    }
    if (user.notificationsEnabled === false) {
        badge.classList.add("hidden");
        listEl.innerHTML = `<div class="opacity-60 text-center py-3">الإشعارات معطّلة من إعدادات حسابك.</div>`;
        return;
    }

    const db = getDB();
    const relevant = (db.userNotifications || []).filter(n => n.targetUsername === "*" || n.targetUsername === user.username);
    const unread = relevant.filter(n => !(n.readBy || []).includes(user.username)).length;

    if (unread > 0) {
        badge.innerText = unread;
        badge.classList.remove("hidden");
    } else {
        badge.classList.add("hidden");
    }

    listEl.innerHTML = relevant.length
        ? relevant.slice(0, 15).map(n => `
            <div onclick="handleUserNotifClick('${n.categoryType}')" class="p-2.5 rounded-xl glass-panel cursor-pointer hover:border-[#c94717] transition">
                <div class="font-bold leading-relaxed">${n.message}</div>
                <div class="text-[10px] opacity-55 font-en mt-1">${n.time}</div>
            </div>
        `).join("")
        : `<div class="opacity-60 text-center py-3">لا توجد إشعارات جديدة.</div>`;
}

function handleUserNotifClick(catType) {
    document.getElementById("userNotifDropdown")?.classList.add("hidden");
    if (catType === "realestate") switchMarket("realestate");
    else if (catType === "tips") showSection("tips");
    else if (catType === "services") showSection("services");
    else switchMarket("cars");
}

function markAllUserNotifsRead() {
    const user = getActiveUserSession();
    if (!user) return;
    const db = getDB();
    (db.userNotifications || []).forEach(n => {
        if (!Array.isArray(n.readBy)) n.readBy = [];
        if (!n.readBy.includes(user.username)) n.readBy.push(user.username);
    });
    saveDB(db);
    renderUserNotifications();
}

// ==========================================
// 10. شريتا (عروض لقطة) و (أجور نشر)
// ==========================================
function startSpotlightAutoRotation() {
    clearInterval(laqtaAutoTimer);
    clearInterval(feeAutoTimer);

    laqtaAutoTimer = setInterval(() => {
        const db = getDB();
        const list = getVisibleMarketItems(db).filter(i => i.isUrgent);
        if (list.length > 1) {
            laqtaSlidehome = (laqtaSlidehome + 1) % list.length;
            scrollSpotlightTohome("laqtaCarouselContainer", laqtaSlidehome);
            updateSpotlightDots("laqtaDotsContainer", list.length, laqtaSlidehome);
        }
    }, 4500);

    feeAutoTimer = setInterval(() => {
        const db = getDB();
        const list = getVisibleMarketItems(db).filter(i => i.publishMode === "fee");
        if (list.length > 1) {
            feeSlidehome = (feeSlidehome + 1) % list.length;
            scrollSpotlightTohome("feeCarouselContainer", feeSlidehome);
            updateSpotlightDots("feeDotsContainer", list.length, feeSlidehome);
        }
    }, 5200);
}

function getVisibleMarketItems(db) {
    return (db.listings || []).filter(item =>
        item.status !== "pending" &&
        item.status !== "rejected" &&
        item.status !== "expired" &&
        !item.hiddenFromUsers &&
        item.category === currentMarket
    );
}

function createSpotlightSlideHTML(item, badgeText) {
    const isSold = item.status === "sold";
    return `
        <div class="spotlight-slide p-0.5">
            <div onclick="openDetailsModal(${item.id})" class="rounded-2xl overflow-hidden glass-panel border border-white/15 cursor-pointer group flex flex-col justify-between ${badgeText === "لقطة" ? "offer-urgent-highlight" : "offer-fee-highlight"}">
                <div class="relative h-28 sm:h-40 overflow-hidden">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <span class="absolute top-1.5 right-1.5 brand-accent-bg text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow">${badgeText}</span>
                    <span class="absolute bottom-1.5 left-1.5 bg-black/75 text-white text-[8px] sm:text-[9px] font-en font-bold px-1.5 py-0.5 rounded-full">${item.code}</span>
                    ${isSold ? `<div class="absolute inset-0 bg-black/75 flex items-center justify-center"><span class="bg-emerald-600 text-white font-black px-3 py-0.5 rounded-full text-[10px]">مباع ✓</span></div>` : ""}
                </div>
                <div class="p-2 sm:p-3">
                    <h3 class="font-extrabold text-[11px] sm:text-sm line-clamp-1">${item.title}</h3>
                    <div class="flex items-center justify-between gap-1 mt-1">
                        <span class="font-en font-black text-xs sm:text-base text-[#c94717]">$${Number(item.price).toLocaleString()}</span>
                        <span class="text-[9px] sm:text-[10px] font-extrabold text-[#c94717]">التفاصيل ←</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderSpotlightDots(containerId, count, activeIdx, type) {
    const box = document.getElementById(containerId);
    if (!box) return;
    if (count <= 1) {
        box.innerHTML = "";
        return;
    }
    box.innerHTML = Array.from({ length: count }, (_, idx) => `
        <button type="button"
                aria-label="عرض ${idx + 1}"
                onclick="jumpSpotlightTo('${type}', ${idx})"
                class="spotlight-dot ${idx === activeIdx ? 'active' : ''}"></button>
    `).join("");
}

function updateSpotlightDots(containerId, count, activeIdx) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const dots = box.querySelectorAll(".spotlight-dot");
    dots.forEach((d, i) => d.classList.toggle("active", i === activeIdx));
}

function scrollSpotlightTohome(viewportId, idx) {
    const vp = document.getElementById(viewportId);
    if (!vp) return;
    vp.scrollTo({
        left: -idx * vp.clientWidth,
        behavior: "smooth"
    });
}

function jumpSpotlightTo(type, idx) {
    if (type === "laqta") {
        laqtaSlidehome = idx;
        scrollSpotlightTohome("laqtaCarouselContainer", idx);
        const list = getVisibleMarketItems(getDB()).filter(i => i.isUrgent);
        updateSpotlightDots("laqtaDotsContainer", list.length, idx);
    } else {
        feeSlidehome = idx;
        scrollSpotlightTohome("feeCarouselContainer", idx);
        const list = getVisibleMarketItems(getDB()).filter(i => i.publishMode === "fee");
        updateSpotlightDots("feeDotsContainer", list.length, idx);
    }
    startSpotlightAutoRotation();
}

function bindTouchSwipeToSpotlight(viewportId, type) {
    const vp = document.getElementById(viewportId);
    if (!vp || vp.dataset.swipeBound === "1") return;
    vp.dataset.swipeBound = "1";

    let scrollTimeout = null;
    vp.addEventListener("scroll", () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            if (!vp.clientWidth) return;
            const idx = Math.round(Math.abs(vp.scrollLeft) / vp.clientWidth);
            const list = type === "laqta"
                ? getVisibleMarketItems(getDB()).filter(i => i.isUrgent)
                : getVisibleMarketItems(getDB()).filter(i => i.publishMode === "fee");
            if (list.length > 0) {
                const clamped = Math.max(0, Math.min(list.length - 1, idx));
                if (type === "laqta") {
                    laqtaSlidehome = clamped;
                    updateSpotlightDots("laqtaDotsContainer", list.length, clamped);
                } else {
                    feeSlidehome = clamped;
                    updateSpotlightDots("feeDotsContainer", list.length, clamped);
                }
            }
        }, 80);
    }, { passive: true });
}

function renderSpotlightCarousels() {
    const db = getDB();
    const visibleItems = getVisibleMarketItems(db);

    const laqtaList = visibleItems.filter(i => i.isUrgent);
    const feeList = visibleItems.filter(i => i.publishMode === "fee");

    const laqtaBox = document.getElementById("laqtaCarouselContainer");
    const feeBox = document.getElementById("feeCarouselContainer");

    if (laqtaBox) {
        if (laqtaList.length === 0) {
            laqtaBox.innerHTML = `<div class="h-32 sm:h-44 rounded-2xl glass-panel flex items-center justify-center text-center p-2 text-[11px] sm:text-xs opacity-65 font-bold">لا توجد عروض لقطة حالياً</div>`;
            renderSpotlightDots("laqtaDotsContainer", 0, 0, "laqta");
        } else {
            if (laqtaSlidehome >= laqtaList.length) laqtaSlidehome = 0;
            laqtaBox.innerHTML = `<div class="spotlight-track">${laqtaList.map(item => createSpotlightSlideHTML(item, "لقطة")).join("")}</div>`;
            renderSpotlightDots("laqtaDotsContainer", laqtaList.length, laqtaSlidehome, "laqta");
            bindTouchSwipeToSpotlight("laqtaCarouselContainer", "laqta");
            requestAnimationFrame(() => scrollSpotlightTohome("laqtaCarouselContainer", laqtaSlidehome));
        }
    }

    if (feeBox) {
        if (feeList.length === 0) {
            feeBox.innerHTML = `<div class="h-32 sm:h-44 rounded-2xl glass-panel flex items-center justify-center text-center p-2 text-[11px] sm:text-xs opacity-65 font-bold">لا توجد عروض أجور نشر حالياً</div>`;
            renderSpotlightDots("feeDotsContainer", 0, 0, "fee");
        } else {
            if (feeSlidehome >= feeList.length) feeSlidehome = 0;
            feeBox.innerHTML = `<div class="spotlight-track">${feeList.map(item => createSpotlightSlideHTML(item, "أجور نشر")).join("")}</div>`;
            renderSpotlightDots("feeDotsContainer", feeList.length, feeSlidehome, "fee");
            bindTouchSwipeToSpotlight("feeCarouselContainer", "fee");
            requestAnimationFrame(() => scrollSpotlightTohome("feeCarouselContainer", feeSlidehome));
        }
    }
}

function renderListings() {
    const db = getDB();
    let items = getVisibleMarketItems(db);

    const govVal = (document.getElementById("flt_governorate")?.value || "").trim();
    const priceMinRaw = document.getElementById("flt_price_min")?.value;
    const priceMaxRaw = document.getElementById("flt_price_max")?.value;
    const quickQuery = (document.getElementById("flt_quick_query")?.value || "").trim().toLowerCase();

    if (govVal) {
        items = items.filter(item => (item.govName || "") === govVal);
    }
    if (priceMinRaw !== undefined && priceMinRaw !== "" && !isNaN(Number(priceMinRaw))) {
        items = items.filter(item => Number(item.price) >= Number(priceMinRaw));
    }
    if (priceMaxRaw !== undefined && priceMaxRaw !== "" && !isNaN(Number(priceMaxRaw))) {
        items = items.filter(item => Number(item.price) <= Number(priceMaxRaw));
    }
    if (quickQuery) {
        items = items.filter(item =>
            (item.code || "").toLowerCase().includes(quickQuery) ||
            (item.title || "").toLowerCase().includes(quickQuery) ||
            (item.desc || "").toLowerCase().includes(quickQuery)
        );
    }

    const activeControls = Array.from(document.querySelectorAll(".dyn-filter-control"));
    activeControls.forEach(ctrl => {
        const val = (ctrl.value || "").trim().toLowerCase();
        if (!val) return;
        const fltId = ctrl.getAttribute("data-filter-id");
        items = items.filter(item => {
            const customVal = item.customFields && item.customFields[fltId]
                ? String(item.customFields[fltId]).toLowerCase()
                : "";
            return customVal.includes(val);
        });
    });

    const badgeOuter = document.getElementById("resultsCountBadge");
    const badgeInner = document.getElementById("resultsCountBadgeInner");
    if (badgeOuter) badgeOuter.innerText = items.length;
    if (badgeInner) badgeInner.innerText = items.length;

    renderSpotlightCarousels();

    document.getElementById("listingsGrid").innerHTML = items.length
        ? items.map(createCardHTML).join("")
        : `<div class="col-span-full glass-panel rounded-3xl text-center py-12 opacity-60 font-bold text-xs">لا توجد عروض مطابقة لخيارات البحث الحالية.</div>`;
}

function createCardHTML(item) {
    const db = getDB();
    const isSold = item.status === "sold";
    const allImgs = Array.isArray(item.images) && item.images.length ? item.images : [item.image];
    const extraCount = allImgs.length > 1 ? allImgs.length - 1 : 0;

    const chips = [];
    if (item.govName) chips.push(`<span class="spec-chip">${item.govName}</span>`);
    if (item.mileageText) chips.push(`<span class="spec-chip font-en">${item.mileageText}</span>`);

    const fieldsDef = (db.settings.searchFilters && db.settings.searchFilters[item.category]) || [];
    fieldsDef.forEach(f => {
        const val = item.customFields && item.customFields[f.id];
        if (val && chips.length < 3) chips.push(`<span class="spec-chip truncate max-w-[110px]">${val}</span>`);
    });

    return `
        <div class="glass-card flex flex-col justify-between overflow-hidden group ${isSold ? 'opacity-80' : ''}">
            <div>
                <div class="relative h-32 sm:h-44 overflow-hidden m-2 rounded-xl sm:rounded-2xl cursor-pointer" onclick="openDetailsModal(${item.id})">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
                    <span class="absolute top-2 right-2 bg-black/70 backdrop-blur-md text-white text-[9px] sm:text-[10px] font-en font-bold px-2 py-0.5 rounded-full">${item.code}</span>
                    <button type="button" onclick="shareOrCopyListingLink(event, ${item.id})" title="مشاركة / نسخ رابط العرض" class="absolute top-2 left-2 w-7 h-7 rounded-full bg-black/70 hover:bg-[#c94717] text-white text-[11px] flex items-center justify-center transition shadow">
                        <i class="fa-solid fa-share-nodes"></i>
                    </button>
                    ${extraCount > 0 ? `<span class="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full"><i class="fa-regular fa-images ml-0.5"></i> +${extraCount}</span>` : ''}
                    ${isSold ? `<div class="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center"><span class="bg-emerald-600 text-white font-black px-3.5 py-1 rounded-full text-xs shadow-lg">تم البيع ✓</span></div>` : ''}
                </div>

                <div class="px-2.5 sm:px-4 pt-1">
                    <h3 class="font-extrabold text-xs sm:text-base line-clamp-1">${item.title}</h3>
                    <div class="flex flex-wrap gap-1 my-2">
                        ${chips.join("") || `<span class="spec-chip">${item.publishMode === "fee" ? "أجور نشر" : "عمولة"}</span>`}
                    </div>
                </div>
            </div>

            <div class="px-2.5 sm:px-4 pb-2.5 sm:pb-4 pt-2 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-1">
                <div class="min-w-0">
                    <div class="text-[9px] sm:text-[10px] opacity-60 font-bold">السعر</div>
                    <div class="text-sm sm:text-lg font-extrabold font-en text-[#c94717] truncate">$${Number(item.price).toLocaleString()}</div>
                </div>
                <button onclick="openDetailsModal(${item.id})" class="bg-[#0f172a] dark:bg-[#c94717] text-white text-[10px] sm:text-xs font-extrabold px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full hover:scale-105 transition shrink-0">
                    التفاصيل
                </button>
            </div>
        </div>
    `;
}

function openDetailsModal(id) {
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;

    const isSold = item.status === "sold";
    const shareUrl = getListingShareUrl(item);
    const specRows = [];

    if (item.govName) {
        specRows.push(`<div class="glass-panel p-2.5 rounded-xl flex items-center justify-between text-xs"><span class="opacity-70 font-bold">المحافظة:</span><span class="font-black">${item.govName}</span></div>`);
    }
    if (item.mileageText) {
        specRows.push(`<div class="glass-panel p-2.5 rounded-xl flex items-center justify-between text-xs"><span class="opacity-70 font-bold">العداد:</span><span class="font-black font-en">${item.mileageText}</span></div>`);
    }

    const fieldsDef = (db.settings.searchFilters && db.settings.searchFilters[item.category]) || [];
    fieldsDef.forEach(f => {
        const val = item.customFields && item.customFields[f.id];
        if (val) {
            specRows.push(`<div class="glass-panel p-2.5 rounded-xl flex items-center justify-between text-xs"><span class="opacity-70 font-bold">${f.label}:</span><span class="font-black">${val}</span></div>`);
        }
    });

    const gallery = Array.isArray(item.images) && item.images.length ? item.images : [item.image];
    const thumbsHtml = gallery.length > 1
        ? `
            <div class="flex gap-2 overflow-x-auto pb-2 mb-4">
                ${gallery.map((imgSrc, idx) => `
                    <img src="${imgSrc}" onclick="document.getElementById('detailsHeroMainImg').src='${imgSrc}'" ondblclick="openImageLightbox('${imgSrc}')" class="w-20 h-16 rounded-xl object-cover shrink-0 cursor-pointer border-2 ${idx === 0 ? 'border-[#c94717]' : 'border-white/15'} hover:border-[#c94717] transition">
                `).join("")}
            </div>
        `
        : "";

    const actionAreaHtml = isSold
        ? `
            <div class="w-full bg-emerald-600/20 border border-emerald-500/40 text-emerald-500 font-black py-3.5 rounded-2xl text-center text-xs">
                <i class="fa-solid fa-circle-check ml-1"></i> هذا العرض مباع ولا يمكن طلبه حالياً (كود: <span class="font-en">${item.code}</span>)
            </div>
        `
        : `
            <div id="purchaseActionBox" class="space-y-3">
                <button type="button" onclick="handleRequestPurchase(${item.id})" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl text-center shadow-lg transition flex items-center justify-center gap-2 text-xs">
                    <i class="fa-brands fa-whatsapp text-lg"></i>
                    <span>طلب شراء هذا العرض عبر واتساب</span>
                </button>
            </div>
        `;

    document.getElementById("detailsModalContent").innerHTML = `
        <div class="relative h-60 sm:h-80 bg-black/40">
            <img id="detailsHeroMainImg" src="${gallery[0]}" onclick="openImageLightbox(this.src)" title="اضغط لتكبير الصورة" class="w-full h-full object-cover cursor-zoom-in">
            <span class="absolute top-4 right-4 bg-black/75 text-white font-en font-black text-xs px-3 py-1 rounded-full border border-white/20">كود العرض: ${item.code}</span>
            <div class="absolute top-4 left-4 flex items-center gap-2">
                <button type="button" onclick="shareOrCopyListingLink(event, ${item.id})" class="px-3 h-10 bg-black/65 hover:bg-[#c94717] backdrop-blur-md text-white rounded-full flex items-center gap-1.5 text-xs font-extrabold transition">
                    <i class="fa-solid fa-share-nodes"></i>
                    <span>مشاركة الرابط</span>
                </button>
                <button onclick="closeModal('detailsModal')" class="w-10 h-10 bg-black/65 backdrop-blur-md text-white rounded-full flex items-center justify-center font-bold">✕</button>
            </div>
        </div>
        <div class="p-5 sm:p-6">
            ${thumbsHtml}
            <div class="flex flex-wrap justify-between items-start gap-4 mb-3">
                <div>
                    <div class="flex items-center gap-2">
                        <h2 class="text-lg sm:text-2xl font-black">${item.title}</h2>
                        ${isSold ? `<span class="bg-emerald-600 text-white text-xs font-black px-3 py-0.5 rounded-full">مباع ✓</span>` : ""}
                    </div>
                </div>
                <div class="text-xl sm:text-2xl font-black font-en text-[#c94717]">$${Number(item.price).toLocaleString()}</div>
            </div>

            <div class="glass-panel p-2.5 rounded-2xl mb-4 flex items-center justify-between gap-2 text-xs">
                <span class="font-en truncate opacity-80" dir="ltr">${shareUrl}</span>
                <button type="button" onclick="copyTextFallback('${escapeAttr(shareUrl)}')" class="brand-accent-bg px-3 py-1 rounded-xl text-[11px] font-extrabold shrink-0">نسخ الرابط</button>
            </div>

            ${specRows.length ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">${specRows.join("")}</div>` : ""}

            ${item.desc ? `<p class="text-xs opacity-85 glass-panel p-4 rounded-2xl mb-5 leading-relaxed">${item.desc}</p>` : ""}

            ${actionAreaHtml}
        </div>
    `;
    document.getElementById("detailsModal").classList.remove("hidden");
}

function handleRequestPurchase(listingId) {
    const db = getDB();
    const item = db.listings.find(i => i.id === listingId);
    if (!item || item.status === "sold") return;

    const user = getActiveUserSession();
    const buyerName = user ? `${user.firstName} ${user.lastName}` : "زائر";
    const buyerUsername = user ? user.username : "زائر";

    const cleanWa = getindexWhatsappForCategory(db, item.category);
    const listingUrl = getListingShareUrl(item);
    const waMsg = encodeURIComponent(`مرحباً إدارة SAYARTO & BAYTO، أرغب بشراء العرض:
- رمز العرض: ${item.code}
- العرض: ${item.title}
- السعر: $${Number(item.price).toLocaleString()}
- رابط العرض: ${listingUrl}`);
    const waUrl = cleanWa ? `https://wa.me/${cleanWa}?text=${waMsg}` : "";

    db.purchaseRequests = db.purchaseRequests || [];
    db.purchaseRequests.unshift({
        id: Date.now(),
        listingId: item.id,
        listingCode: item.code,
        listingTitle: item.title,
        listingUrl,
        buyerName,
        buyerUsername,
        time: nowStamp()
    });

    addAuditLog(db, buyerUsername, "طلب شراء عرض وإصدار كود", `الكود: ${item.code} • ${item.title}`);
    pushindexNotification(db, `طلب شراء جديد على العرض (${item.title}) بكود (${item.code}) من (${buyerName})`, "active", "");
    saveDB(db);

    const box = document.getElementById("purchaseActionBox");
    if (box) {
        box.innerHTML = `
            <div class="glass-panel p-4 rounded-2xl border border-emerald-500/40 text-center space-y-2.5">
                <div class="text-xs font-bold text-emerald-500">تم تسجيل طلبك وإرفاق رمز العرض ورابطه</div>
                <div class="text-xl font-black font-en tracking-wider text-[#c94717] bg-black/10 dark:bg-white/5 py-2 rounded-xl select-all">${item.code}</div>
                <div class="text-[11px] font-en break-all opacity-75" dir="ltr">${listingUrl}</div>
                ${waUrl ? `
                    <a href="${waUrl}" target="_blank" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-2xl text-center shadow-lg transition flex items-center justify-center gap-2 text-xs">
                        <i class="fa-brands fa-whatsapp text-lg"></i>
                        <span>فتح واتساب مع الكود والرابط (${item.code})</span>
                    </a>
                ` : `<div class="text-xs opacity-70">لم يتم تعيين رقم واتساب للشراء في إعدادات الإدارة بعد.</div>`}
            </div>
        `;
    }
    if (waUrl) window.open(waUrl, "_blank");
}

function closeModal(id) {
    document.getElementById(id)?.classList.add("hidden");
}

// ==========================================
// 11. إضافة عرض من المستخدم (العمولة وأجور النشر بالمدة والسعر + المحافظة + العداد KM/mile + واتساب فوري بالكود)
// ==========================================
function openAddModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("لا يمكنك إضافة عرض إلا بعد إنشاء حساب أو تسجيل الدخول.");
        openUserAuthModal("register");
        return;
    }
    setActiveTopNav("add");
    populateGovernorateDropdowns();
    userListingImages = [];
    userListingCoverhome = 0;
    renderUserListingImagesPreview();
    document.getElementById("add_ownerName").value = `${user.firstName} ${user.lastName}`;
    document.getElementById("add_ownerPhone").value = String(user.phone || "").replace(/[^\d]/g, "");

    const db = getDB();
    populatePaymentMethodSelect(document.getElementById("add_feePaymentMethod"), db);
    renderPublishRulesBanner();
    toggleAddFormFields();
    toggleListingFeePaymentBox();
    document.getElementById("addListingModal").classList.remove("hidden");
}

function renderPublishRulesBanner() {
    const db = getDB();
    const banner = document.getElementById("addPublishInfoBanner");
    const daysSel = document.getElementById("add_feeDays");
    if (!banner) return;

    const commissionVal = db.settings.commissionText || "حسب تحديد الإدارة";
    const noteVal = db.settings.publishNote || "";
    const tiers = db.settings.listingFeeTiers || [];

    const tiersSummary = tiers.length
        ? tiers.map(t => `<span class="spec-chip font-en">${t.label ? t.label + " • " : ""}${t.days} يوم = $${Number(t.price).toLocaleString()}</span>`).join("")
        : `<span class="opacity-65">لا توجد باقات أيام محددة حالياً</span>`;

    banner.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
            <div><strong class="text-[#c94717]">العمولة:</strong> <span class="font-extrabold">${commissionVal}</span></div>
            ${noteVal ? `<div class="opacity-75">${noteVal}</div>` : ""}
        </div>
        <div class="pt-1 border-t border-black/10 dark:border-white/10">
            <div class="font-bold opacity-75 mb-1.5">أجور النشر (المدة والأيام والأسعار):</div>
            <div class="flex flex-wrap gap-1.5">${tiersSummary}</div>
        </div>
    `;

    if (daysSel) {
        daysSel.innerHTML = tiers.length
            ? tiers.map(t => `<option value="${t.days}" data-price="${t.price}">${t.days} يوم — $${Number(t.price).toLocaleString()}${t.label ? ` (${t.label})` : ""}</option>`).join("")
            : `<option value="1" data-price="0">1 يوم — $0</option>`;
    }
}

function toggleListingFeePaymentBox() {
    const mode = document.getElementById("add_publishMode")?.value;
    const box = document.getElementById("addFeePaymentBox");
    if (!box) return;
    const isFee = mode === "fee";
    box.classList.toggle("hidden", !isFee);
    if (isFee) updateAddFeePaymentDetails();
}

function updateAddFeePaymentDetails() {
    const db = getDB();
    const sel = document.getElementById("add_feePaymentMethod");
    const val = (sel?.value || "").toLowerCase();
    const label = (sel?.options[sel.selectedhome]?.getAttribute("data-name") || "").toLowerCase();
    const isSham = val.includes("sham") || label.includes("شام");
    const infoBox = document.getElementById("addFeeShamcashInfo");
    if (!infoBox) return;
    infoBox.classList.toggle("hidden", !isSham);
    if (isSham) {
        const acc = db.settings.shamcashAccount || "";
        document.getElementById("addFeeShamcashAcc").innerText = acc || "حسب إعدادات الإدارة";
        const qrEl = document.getElementById("addFeeShamcashQr");
        qrEl.src = db.settings.shamcashQrImage
            ? db.settings.shamcashQrImage
            : (acc ? `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent("SHAMCASH:" + acc)}` : "");
    }
}

function renderDynamicFieldsForForm(containerId, category, controlClass) {
    const db = getDB();
    const box = document.getElementById(containerId);
    if (!box) return;
    const fields = (db.settings.searchFilters && db.settings.searchFilters[category]) || [];

    if (fields.length === 0) {
        box.innerHTML = `<div class="col-span-full text-center text-xs opacity-65 py-2">لا توجد مربعات مواصفات إضافية محددة من الإدارة لهذا القسم.</div>`;
        return;
    }

    box.innerHTML = fields.map(f => {
        const reqAttr = f.required ? "required" : "";
        const reqBadge = f.required ? `<span class="text-[#c94717]">*</span>` : `<span class="opacity-50 font-normal">(اختياري)</span>`;
        if (f.type === "select") {
            const opts = (f.options || []).map(o => `<option value="${escapeAttr(o)}">${o}</option>`).join("");
            return `
                <div>
                    <label class="block text-[11px] font-extrabold mb-1">${f.label} ${reqBadge}</label>
                    <select ${reqAttr} class="glass-input w-full ${controlClass}" data-filter-id="${f.id}">
                        <option value="">اختر ${f.label}...</option>
                        ${opts}
                    </select>
                </div>
            `;
        }
        return `
            <div>
                <label class="block text-[11px] font-extrabold mb-1">${f.label} ${reqBadge}</label>
                <input type="${f.type === 'number' ? 'number' : 'text'}" ${reqAttr} placeholder="${escapeAttr(f.label)}" class="glass-input w-full ${controlClass}" data-filter-id="${f.id}">
            </div>
        `;
    }).join("");
}

function toggleAddFormFields() {
    const cat = document.getElementById("add_category").value;
    const mileageBox = document.getElementById("addCarMileageBox");
    const mileageValInput = document.getElementById("add_mileageValue");
    if (mileageBox) {
        mileageBox.classList.toggle("hidden", cat !== "cars");
        if (mileageValInput) mileageValInput.required = (cat === "cars");
    }
    renderDynamicFieldsForForm("addDynamicCustomFields", cat, "add-custom-field");
}

function submitNewListing(e) {
    e.preventDefault();
    const activeUser = getActiveUserSession();
    if (!activeUser) {
        alert("يجب أن يكون لديك حساب مسجل للنشر.");
        closeModal("addListingModal");
        openUserAuthModal("register");
        return;
    }

    const ownerPhone = document.getElementById("add_ownerPhone").value.replace(/[^\d]/g, "").trim();
    if (!ownerPhone) {
        alert("يرجى إدخال رقم هاتف صحيح (أرقام فقط).");
        return;
    }

    const db = getDB();
    const cat = document.getElementById("add_category").value;
    const govId = document.getElementById("add_governorate").value;
    const govObj = (db.settings.governorates || []).find(g => String(g.id) === String(govId));
    const govName = govObj ? govObj.name : "";

    let mileageText = "";
    if (cat === "cars") {
        const unit = document.getElementById("add_mileageUnit")?.value || "KM";
        const val = (document.getElementById("add_mileageValue")?.value || "").trim();
        if (!val) {
            alert("يرجى إدخال رقم عداد السيارة.");
            return;
        }
        mileageText = `${unit} ${Number(val).toLocaleString()}`;
    }

    const publishMode = document.getElementById("add_publishMode").value;
    const feeDays = publishMode === "fee" ? Number(document.getElementById("add_feeDays")?.value || 1) : 0;
    const feeDaySel = document.getElementById("add_feeDays");
    const feePrice = publishMode === "fee" ? Number(feeDaySel?.options[feeDaySel.selectedhome]?.getAttribute("data-price") || 0) : 0;

    const paySel = document.getElementById("add_feePaymentMethod");
    const feePaymentMethod = publishMode === "fee" && paySel
        ? (paySel.options[paySel.selectedhome]?.getAttribute("data-name") || paySel.value)
        : "";
    const feeTxRef = publishMode === "fee" ? (document.getElementById("add_feeTxRef")?.value || "").trim() : "";

    const defaultFallbackImg = cat === "cars"
        ? "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=900&q=85"
        : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85";

    let orderedImages = [...userListingImages];
    if (orderedImages.length > 0 && userListingCoverhome > 0 && userListingCoverhome < orderedImages.length) {
        const [coverImg] = orderedImages.splice(userListingCoverhome, 1);
        orderedImages.unshift(coverImg);
    }
    if (orderedImages.length === 0) {
        orderedImages = [defaultFallbackImg];
    }

    const customFieldsData = {};
    document.querySelectorAll(".add-custom-field").forEach(el => {
        const fid = el.getAttribute("data-filter-id");
        if (fid && el.value.trim()) customFieldsData[fid] = el.value.trim();
    });

    const newCode = generateStructuredListingCode(db, cat, govId);
    const titleVal = document.getElementById("add_title").value.trim();
    const priceVal = Number(document.getElementById("add_price").value);

    const newItem = {
        id: Date.now(),
        code: newCode,
        category: cat,
        govId,
        govName,
        mileageText,
        status: "pending",
        isUrgent: false,
        publishMode,
        feeDays,
        feeHours: feeDays * 24,
        feePrice,
        feePaymentMethod,
        feeStartedAt: "",
        feeExpiresAt: null,
        feePaused: false,
        feeRemainingMs: null,
        feeExpiringSoonNotified: false,
        feeTxRef,
        hiddenFromUsers: false,
        title: titleVal,
        price: priceVal,
        image: orderedImages[0],
        images: orderedImages,
        customFields: customFieldsData,
        desc: document.getElementById("add_desc").value.trim(),
        ownerName: document.getElementById("add_ownerName").value.trim(),
        ownerPhone,
        ownerUsername: activeUser.username,
        createdAt: nowStamp(),
        createdBy: activeUser.username,
        addedByindex: false,
        approvedBy: "",
        approvedAt: ""
    };

    db.listings.unshift(newItem);
    addAuditLog(db, activeUser.username, "إضافة طلب عرض جديد", `${newItem.title} (${newCode}) • ${govName} • ${publishMode === "fee" ? `أجور نشر (${feeDays} يوم)` : "عمولة"}`);
    pushindexNotification(db, `طلب إضافة (${newItem.title}) بكود (${newCode}) [${publishMode === "fee" ? "أجور نشر" : "عمولة"}]`, "requests", publishMode === "fee" ? "fee" : cat);
    saveDB(db);

    closeModal("addListingModal");
    e.target.reset();
    userListingImages = [];
    userListingCoverhome = 0;

    alert(`تم إرسال طلب العرض بنجاح.\nكود الطلب الخاص بك: ${newCode}`);
    const waNum = getindexWhatsappForCategory(db, cat);
    if (waNum) {
        const msg = encodeURIComponent(`مرحباً إدارة SAYARTO & BAYTO، تم إرسال طلب عرض جديد:\n- كود الطلب: ${newCode}\n- القسم: ${cat === "cars" ? "سيارات" : "عقارات"}\n- المحافظة: ${govName || "-"}\n- العنوان: ${titleVal}\n- السعر: $${priceVal.toLocaleString()}\n- نظام النشر: ${publishMode === "fee" ? `أجور نشر (${feeDays} يوم - $${feePrice})` : "عمولة"}`);
        window.open(`https://wa.me/${waNum}?text=${msg}`, "_blank");
    }
}

// ==========================================
// 12. شجرة المهن (الأب ← الابن ← الحفيد) + النصائح للمستخدم
// ==========================================
function populateServiceCascadeSelects(prefix) {
    const db = getDB();
    const cat = document.getElementById(`${prefix}_srv_cat`)?.value || document.getElementById(`${prefix}_srv_category`)?.value || "cars";
    const parentSel = document.getElementById(`${prefix}_srv_parent`);
    if (!parentSel) return;
    const nodes = (db.settings.professionsTree && db.settings.professionsTree[cat]) || [];
    parentSel.innerHTML = `<option value="">اختر الفئة الرئيسية...</option>` + nodes.map(n => `<option value="${escapeAttr(n.name)}">${escapeHtml(n.name)}</option>`).join("");
    populateServiceChildSelect(prefix);
}
function populateServiceChildSelect(prefix) {
    const db = getDB();
    const cat = document.getElementById(`${prefix}_srv_cat`)?.value || document.getElementById(`${prefix}_srv_category`)?.value || "cars";
    const parentName = document.getElementById(`${prefix}_srv_parent`)?.value || "";
    const childSel = document.getElementById(`${prefix}_srv_child`);
    if (!childSel) return;
    const parent = ((db.settings.professionsTree || {})[cat] || []).find(n => n.name === parentName);
    const children = parent?.children || [];
    childSel.innerHTML = `<option value="">اختر الفرع...</option>` + children.map(c => `<option value="${escapeAttr(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    populateServiceGrandchildrenSelect(prefix);
}
function populateServiceGrandchildrenSelect(prefix) {
    const db = getDB();
    const cat = document.getElementById(`${prefix}_srv_cat`)?.value || document.getElementById(`${prefix}_srv_category`)?.value || "cars";
    const parentName = document.getElementById(`${prefix}_srv_parent`)?.value || "";
    const childName = document.getElementById(`${prefix}_srv_child`)?.value || "";
    const grandSel = document.getElementById(`${prefix}_srv_grandchild`);
    const grandWrap = document.getElementById(`${prefix}_srv_grandchildWrap`);
    if (!grandSel) return;
    const parent = ((db.settings.professionsTree || {})[cat] || []).find(n => n.name === parentName);
    const child = (parent?.children || []).find(c => c.name === childName);
    const grandchildren = child?.children || [];
    if (!grandchildren.length) {
        grandSel.innerHTML = `<option value="">لا يوجد تخصص فرعي</option>`;
        if (grandWrap) grandWrap.classList.add("hidden");
    } else {
        if (grandWrap) grandWrap.classList.remove("hidden");
        grandSel.innerHTML = `<option value="">اختر التخصص...</option>` + grandchildren.map(g => `<option value="${escapeAttr(g)}">${escapeHtml(g)}</option>`).join("");
    }
}

function openUserServiceModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("يجب إنشاء حساب أو تسجيل الدخول أولاً لتتمكن من تقديم طلب إضافة مهنة.");
        openUserAuthModal("register");
        return;
    }
    populateGovernorateDropdowns();
    populateServiceCascadeSelects("usr");
    document.getElementById("usr_srv_phone").value = String(user.phone || "").replace(/[^\d]/g, "");
    updateCharCounter("usr_srv_details", "usr_srv_detailsCounter", 350);
    document.getElementById("userServiceModal").classList.remove("hidden");
}

function submitUserServiceRequest(e) {
    e.preventDefault();
    const user = getActiveUserSession();
    if (!user) return;
    const category = document.getElementById("usr_srv_cat").value;
    const parentCategory = document.getElementById("usr_srv_parent")?.value || "";
    const childCategory = document.getElementById("usr_srv_child")?.value || "";
    const subSpecialty = document.getElementById("usr_srv_grandchild")?.value || "";
    const name = document.getElementById("usr_srv_name").value.trim();
    const govName = document.getElementById("usr_srv_gov")?.value || "";
    const city = document.getElementById("usr_srv_city").value.trim();
    const phone = document.getElementById("usr_srv_phone").value.replace(/[^\d]/g, "").trim();
    const details = document.getElementById("usr_srv_details").value.trim();

    const jobLabel = [parentCategory, childCategory, subSpecialty].filter(Boolean).join(" / ") || name;

    const db = getDB();
    const reqId = Date.now();
    db.services.unshift({
        id: reqId,
        category,
        parentCategory,
        childCategory,
        subSpecialty,
        status: "pending",
        name,
        job: jobLabel,
        govName,
        city,
        phone,
        details,
        createdBy: user.username,
        addedByindex: false,
        createdAt: nowStamp(),
        approvedBy: "",
        approvedAt: ""
    });

    addAuditLog(db, user.username, "طلب إضافة مهنة", `${name} (${jobLabel}) • ${govName}`);
    pushindexNotification(db, `طلب إضافة مهنة جديدة (${name})`, "requests", "services");
    saveDB(db);

    closeModal("userServiceModal");
    e.target.reset();
    alert("تم إرسال طلب إضافة المهنة بنجاح، وسيظهر في الطلبات الواردة بعد مراجعته.");
}

function openUserTipModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("يجب إنشاء حساب أو تسجيل الدخول أولاً لتتمكن من تقديم طلب إضافة نصيحة.");
        openUserAuthModal("register");
        return;
    }
    document.getElementById("userTipModal").classList.remove("hidden");
}

function submitUserTip(e) {
    e.preventDefault();
    const user = getActiveUserSession();
    if (!user) return;
    const db = getDB();
    const category = document.getElementById("user_tip_cat").value;
    const title = document.getElementById("user_tip_title").value.trim();
    const body = document.getElementById("user_tip_body").value.trim();

    db.tips.unshift({
        id: Date.now(),
        category,
        title,
        body,
        status: "pending",
        createdBy: user.username,
        addedByindex: false,
        createdAt: nowStamp(),
        approvedBy: "",
        approvedAt: ""
    });

    addAuditLog(db, user.username, "طلب إضافة نصيحة", title);
    pushindexNotification(db, `طلب إضافة نصيحة جديدة (${title})`, "requests", "tips");
    saveDB(db);

    closeModal("userTipModal");
    e.target.reset();
    alert("تم إرسال النصيحة إلى الإدارة للموافقة عليها.");
}

function showSection(sectionName) {
    document.getElementById("heroSection").classList.toggle("hidden", sectionName !== "home");
    document.getElementById("mainMarketSection").classList.toggle("hidden", sectionName !== "home");
    document.getElementById("servicesSection").classList.toggle("hidden", sectionName !== "services");
    document.getElementById("tipsSection").classList.toggle("hidden", sectionName !== "tips");

    if (sectionName === "services") {
        setActiveTopNav("services");
        populateGovernorateDropdowns();
        renderServicesAndTips();
    } else if (sectionName === "tips") {
        setActiveTopNav("tips");
        renderServicesAndTips();
    }
}

function switchServicesCategory(cat) {
    currentServicesCat = cat;
    selectedServiceParent = "";
    selectedServiceChild = "";
    selectedServiceGrandchild = "";
    document.getElementById("srvCatBtn_cars")?.classList.toggle("active", cat === "cars");
    document.getElementById("srvCatBtn_realestate")?.classList.toggle("active", cat === "realestate");
    renderServicesAndTips();
}

function toggleServicesAllMode() {
    servicesShowAllMode = true;
    selectedServiceParent = "";
    selectedServiceChild = "";
    selectedServiceGrandchild = "";
    document.getElementById("srvViewAllBtn")?.classList.add("active");
    renderServicesAndTips();
}

function selectServiceTreeParent(parentName) {
    servicesShowAllMode = false;
    selectedServiceParent = parentName;
    selectedServiceChild = "";
    selectedServiceGrandchild = "";
    document.getElementById("srvViewAllBtn")?.classList.remove("active");
    renderServicesAndTips();
}

function selectServiceTreeChild(parentName, childName) {
    servicesShowAllMode = false;
    selectedServiceParent = parentName;
    selectedServiceChild = childName;
    selectedServiceGrandchild = "";
    renderServicesAndTips();
}
function selectServiceTreeGrandchild(parentName, childName, grandchildName) {
    servicesShowAllMode = false;
    selectedServiceParent = parentName;
    selectedServiceChild = childName;
    selectedServiceGrandchild = grandchildName;
    renderServicesAndTips();
}

function switchTipsCategory(cat) {
    currentTipsCat = cat;
    ["all", "cars", "realestate"].forEach(k => {
        document.getElementById(`tipCatBtn_${k}`)?.classList.toggle("active", k === cat);
    });
    renderServicesAndTips();
}

function renderServicesAndTips() {
    const db = getDB();
    const treePanel = document.getElementById("servicesTreePanel");
    const treeNodes = (db.settings.professionsTree && db.settings.professionsTree[currentServicesCat]) || [];

    if (treePanel) {
        const rootLabel = currentServicesCat === "cars" ? "مهن السيارات" : "مهن العقارات";
        const activeParentObj = treeNodes.find(n => n.name === selectedServiceParent);
        const childNodes = (activeParentObj && Array.isArray(activeParentObj.children)) ? activeParentObj.children : [];
        const activeChildObj = childNodes.find(c => c.name === selectedServiceChild);
        const grandchildren = (activeChildObj && Array.isArray(activeChildObj.children)) ? activeChildObj.children : [];

        treePanel.innerHTML = `
            <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="brand-accent-bg px-3 py-1 rounded-full font-black">${rootLabel}</span>
                ${treeNodes.map(node => `
                    <button type="button" onclick="selectServiceTreeParent('${escapeAttr(node.name)}')" class="nav-pill px-3 py-1 rounded-full font-extrabold ${(!servicesShowAllMode && selectedServiceParent === node.name) ? 'active' : ''}">
                        ${node.name}
                    </button>
                `).join("")}
            </div>
            ${(!servicesShowAllMode && selectedServiceParent && childNodes.length > 0) ? `
                <div class="profession-tree-level pt-2.5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center gap-1.5 text-xs">
                    <span class="opacity-70 font-bold">الفروع:</span>
                    ${childNodes.map(c => `<button type="button" onclick="selectServiceTreeChild('${escapeAttr(selectedServiceParent)}','${escapeAttr(c.name)}')" class="nav-pill px-2.5 py-1 rounded-full text-[11px] font-bold ${selectedServiceChild === c.name ? 'active' : ''}">${escapeHtml(c.name)}</button>`).join("")}
                </div>
            ` : ""}
            ${(!servicesShowAllMode && selectedServiceParent && selectedServiceChild && grandchildren.length > 0) ? `
                <div class="profession-tree-level pt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
                    <span class="opacity-70 font-bold">التخصصات:</span>
                    ${grandchildren.map(gc => `<button type="button" onclick="selectServiceTreeGrandchild('${escapeAttr(selectedServiceParent)}','${escapeAttr(selectedServiceChild)}','${escapeAttr(gc)}')" class="nav-pill px-2.5 py-1 rounded-full text-[11px] font-bold ${selectedServiceGrandchild === gc ? 'active' : ''}">${escapeHtml(gc)}</button>`).join("")}
                </div>
            ` : ""}
        `;
    }

    const govFilter = (document.getElementById("srv_govFilter")?.value || "").trim();
    let approvedServices = (db.services || []).filter(s => s.status !== "pending" && s.status !== "rejected" && s.category === currentServicesCat);

    if (govFilter) {
        approvedServices = approvedServices.filter(s => (s.govName || s.city || "").includes(govFilter));
    }
    if (!servicesShowAllMode && selectedServiceParent) {
        approvedServices = approvedServices.filter(s =>
            (s.parentCategory || s.job || "").includes(selectedServiceParent)
        );
        if (selectedServiceChild) approvedServices = approvedServices.filter(s => (s.childCategory || "").includes(selectedServiceChild));
        if (selectedServiceGrandchild) approvedServices = approvedServices.filter(s => (s.subSpecialty || "").includes(selectedServiceGrandchild));
    }

    document.getElementById("servicesGrid").innerHTML = approvedServices.length
        ? approvedServices.map(s => `
            <div class="glass-card p-5 flex flex-col justify-between">
                <div>
                    <div class="flex flex-wrap items-center gap-1.5 mb-2">
                        <span class="spec-chip text-[#c94717]">${s.job}</span>
                        ${s.govName ? `<span class="spec-chip">${s.govName}</span>` : ""}
                    </div>
                    <h3 class="font-extrabold text-base sm:text-lg">${s.name}</h3>
                    <p class="text-xs opacity-70 mt-1"><i class="fa-solid fa-location-dot ml-1 text-[#c94717]"></i> ${s.city}</p>
                    ${s.details ? `<p class="text-xs opacity-80 mt-2 leading-relaxed">${s.details}</p>` : ""}
                </div>
                <a href="https://wa.me/${String(s.phone || "").replace(/[^\d]/g, "")}" target="_blank" class="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-xl text-center text-xs transition">
                    تواصل عبر واتساب (${s.phone})
                </a>
            </div>
        `).join("")
        : `<div class="col-span-full glass-panel rounded-3xl text-center py-10 opacity-60 font-bold text-xs">لا توجد مهن منشورة ضمن هذا التصنيف حالياً.</div>`;

    const approvedTips = (db.tips || []).filter(t => t.status !== "pending" && t.status !== "rejected" && (currentTipsCat === "all" || t.category === currentTipsCat));
    document.getElementById("tipsGrid").innerHTML = approvedTips.length
        ? approvedTips.map(t => `
            <div class="glass-card p-5">
                <span class="spec-chip text-[#c94717]">${t.category === "cars" ? "نصيحة سيارات" : "نصيحة عقارات"}</span>
                <h3 class="font-extrabold text-base sm:text-lg mt-2 mb-2">${t.title}</h3>
                <p class="text-xs sm:text-sm opacity-80 leading-relaxed">${t.body}</p>
            </div>
        `).join("")
        : `<div class="col-span-full glass-panel rounded-3xl text-center py-10 opacity-60 font-bold text-xs">لا توجد نصائح منشورة في هذا القسم حالياً.</div>`;
}

// ==========================================
// 13. لوحة الإدارة: الصلاحيات، الشريط الجانبي، المحافظات، العمولة وأجور النشر، شجرة المهن، والإعلانات
// ==========================================
let loggedindex = null;
let currentReqSubTab = "all";
let currentActiveSubTab = "all";
let currentUserSubTab = "active";
let tempFilterOptions = [];

function checkindexSession() {
    try {
        const sess = JSON.parse(sessionStorage.getItem("sb_index_session") || "null");
        if (!sess || !sess.id) return;
        const db = getDB();
        const found = db.indexs.find(a => a.id === sess.id && a.status !== "suspended");
        if (found) {
            loggedindex = found;
            showindexDashboardUI();
        }
    } catch {}
}

function handleindexLogin(e) {
    e.preventDefault();
    const db = getDB();
    const u = document.getElementById("adm_user").value.trim();
    const p = document.getElementById("adm_pass").value;
    const found = db.indexs.find(a => a.username.toLowerCase() === u.toLowerCase() && a.pass === p);
    if (!found) {
        alert("بيانات الدخول غير صحيحة");
        return;
    }
    if (found.status === "suspended") {
        alert("هذا الحساب موقوف مؤقتاً من الإدارة.");
        return;
    }
    found.lastLogin = nowStamp();
    addAuditLog(db, found.username, "تسجيل دخول لوحة الإدارة", found.name);
    saveDB(db);

    loggedindex = found;
    sessionStorage.setItem("sb_index_session", JSON.stringify({ id: found.id }));
    showindexDashboardUI();
}

function logoutindex() {
    if (loggedindex) {
        const db = getDB();
        addAuditLog(db, loggedindex.username, "تسجيل خروج لوحة الإدارة", loggedindex.name);
        saveDB(db);
    }
    loggedindex = null;
    sessionStorage.removeItem("sb_index_session");
    document.getElementById("indexDashboard").classList.add("hidden");
    document.getElementById("indexLoginScreen").classList.remove("hidden");
}

function hasPerm(permKey) {
    if (!loggedindex) return false;
    if (loggedindex.isSuper || loggedindex.roleMode === "full") return true;
    return Boolean(loggedindex.perms && loggedindex.perms[permKey]);
}

function showindexDashboardUI() {
    applySiteLogos();
    document.getElementById("indexLoginScreen").classList.add("hidden");
    document.getElementById("indexDashboard").classList.remove("hidden");
    document.getElementById("currentindexBadge").innerText =
        `${loggedindex.name} (${loggedindex.isSuper ? "مدير أساسي" : (loggedindex.roleMode === "full" ? "صلاحيات كاملة" : "مشرف بصلاحيات مخصصة")})`;

    applyRoleVisibilityToindexUI();

    const firstAllowed = getFirstAllowedindexTab();
    switchindexTab(firstAllowed, document.getElementById(`sideBtn_${firstAllowed}`));
    renderindexDashboard();
}

function getFirstAllowedindexTab() {
    if (hasPerm("req_view")) return "requests";
    if (hasPerm("act_view")) return "active";
    if (hasPerm("dir_add")) return "direct_add";
    if (hasPerm("fields_manage")) return "listing_fields";
    if (hasPerm("promo_view") || hasPerm("promo_manage") || hasPerm("promo_pricing")) return "promos";
    if (hasPerm("users_view") || hasPerm("users_manage") || hasPerm("stats_views")) return "users";
    if (loggedindex.isSuper) return "supervisors";
    if (hasPerm("cms_manage")) return "cms";
    if (hasPerm("audit_view")) return "audit";
    return "requests";
}

function applyRoleVisibilityToindexUI() {
    const setVis = (id, show) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("hidden", !show);
    };

    setVis("sideBtn_requests", hasPerm("req_view"));
    setVis("sideBtn_active", hasPerm("act_view"));
    setVis("sideBtn_direct_add", hasPerm("dir_add"));
    setVis("sideBtn_listing_fields", hasPerm("fields_manage"));
    setVis("sideBtn_professions_tree", hasPerm("fields_manage"));
    setVis("sideBtn_promos", hasPerm("promo_view") || hasPerm("promo_manage") || hasPerm("promo_pricing"));
    setVis("sideBtn_users", hasPerm("users_view") || hasPerm("users_manage") || hasPerm("stats_views"));
    setVis("sideBtn_supervisors", Boolean(loggedindex && loggedindex.isSuper));
    setVis("sideBtn_cms", hasPerm("cms_manage"));
    setVis("sideBtn_preview", hasPerm("cms_manage") || hasPerm("act_view"));
    setVis("sideBtn_audit", hasPerm("audit_view"));

    setVis("admStatViewsCard", hasPerm("stats_views"));
    setVis("admStatUsersCard", hasPerm("users_view") || hasPerm("stats_views"));
}

function toggleindexSidebar(forceState = null) {
    const sidebar = document.getElementById("indexGlassSidebar");
    const arrow = document.getElementById("sidebarArrowIcon");
    if (!sidebar) return;
    const isExpanded = forceState !== null ? forceState : !sidebar.classList.toggle("expanded") === false;
    sidebar.classList.toggle("expanded", isExpanded);
    if (arrow) {
        arrow.className = isExpanded ? "fa-solid fa-angles-right" : "fa-solid fa-angles-left";
    }
}

function handleSidebarParentClick(tabName, submenuId, btnEl) {
    const sidebar = document.getElementById("indexGlassSidebar");
    const submenu = document.getElementById(submenuId);
    if (sidebar && !sidebar.classList.contains("expanded")) {
        toggleindexSidebar(true);
        if (submenu) submenu.classList.remove("hidden");
    } else if (submenu) {
        submenu.classList.toggle("hidden");
    }
    switchindexTab(tabName, btnEl);
}

function selectindexSubBranch(tabName, subKey) {
    if (tabName === "requests") {
        currentReqSubTab = subKey;
        document.querySelectorAll(".req-sub-btn").forEach(b => {
            const match = b.getAttribute("onclick")?.includes(`'${subKey}'`);
            b.classList.toggle("active", Boolean(match));
        });
    } else if (tabName === "active") {
        currentActiveSubTab = subKey;
        document.querySelectorAll(".act-sub-btn").forEach(b => {
            const match = b.getAttribute("onclick")?.includes(`'${subKey}'`);
            b.classList.toggle("active", Boolean(match));
        });
    }
    switchindexTab(tabName, document.getElementById(`sideBtn_${tabName}`));
    renderindexDashboard();
}

function selectindexUserBranch(branchKey) {
    switchindexTab("users", document.getElementById("sideBtn_users"));
    switchUserSubTab(branchKey);
}

function switchindexTab(tabName, btn) {
    const permMap = {
        requests: "req_view",
        active: "act_view",
        direct_add: "dir_add",
        listing_fields: "fields_manage",
        professions_tree: "fields_manage",
        promos: "promo_view",
        users: "users_view",
        supervisors: "isSuper",
        cms: "cms_manage",
        preview: "act_view",
        audit: "audit_view"
    };
    const reqPerm = permMap[tabName];
    if (reqPerm === "isSuper" && !loggedindex?.isSuper) return;
    if (reqPerm && reqPerm !== "isSuper" && !hasPerm(reqPerm) && tabName !== "promos" && tabName !== "users") return;

    document.querySelectorAll(".index-tab").forEach(el => el.classList.add("hidden"));
    document.getElementById(`tab_${tabName}`)?.classList.remove("hidden");
    document.querySelectorAll(".sidebar-nav-item").forEach(el => el.classList.remove("active"));
    const targetBtn = btn || document.getElementById(`sideBtn_${tabName}`);
    if (targetBtn) targetBtn.classList.add("active");

    if (tabName === "preview") {
        refreshSitePreview();
    }
    if (tabName === "direct_add") {
        populateGovernorateDropdowns();
        populateServiceCascadeSelects("dir");
        toggleDirectAddFields();
    }
    if (tabName === "listing_fields") {
        renderindexGovernorates();
        renderPublishRulesindex();
        renderindexFiltersManager();
    }
    if (tabName === "professions_tree") {
        renderindexProfessionsTree();
    }
    if (tabName === "promos") {
        renderPromosindexSection();
    }
}

function refreshSitePreview() {
    const iframe = document.getElementById("sitePreviewFrame");
    if (iframe) iframe.src = iframe.src;
}

function toggleindexNotifications() {
    document.getElementById("indexNotifDropdown")?.classList.toggle("hidden");
}

function renderindexNotifications() {
    const db = getDB();
    const notifs = db.indexNotifications || [];
    const unread = notifs.filter(n => !n.read).length;
    const badge = document.getElementById("indexNotifBadge");
    const listEl = document.getElementById("indexNotifList");
    if (!badge || !listEl) return;

    if (unread > 0) {
        badge.innerText = unread;
        badge.classList.remove("hidden");
    } else {
        badge.classList.add("hidden");
    }

    listEl.innerHTML = notifs.length
        ? notifs.slice(0, 20).map(n => `
            <div onclick="openindexNotifTarget('${n.targetTab}', '${n.targetSubTab || ''}')" class="p-2.5 rounded-xl glass-panel cursor-pointer hover:border-[#c94717] transition ${n.read ? 'opacity-65' : 'border border-[#c94717]/40'}">
                <div class="font-bold leading-relaxed">${n.message}</div>
                <div class="text-[10px] opacity-55 font-en mt-1">${n.time}</div>
            </div>
        `).join("")
        : `<div class="opacity-60 text-center py-3">لا توجد إشعارات.</div>`;
}

function openindexNotifTarget(tabName, subTab) {
    document.getElementById("indexNotifDropdown")?.classList.add("hidden");
    if (subTab && tabName === "requests") selectindexSubBranch("requests", subTab);
    else if (subTab && tabName === "active") selectindexSubBranch("active", subTab);
    else switchindexTab(tabName, document.getElementById(`sideBtn_${tabName}`));
}

function markAllindexNotifsRead() {
    const db = getDB();
    (db.indexNotifications || []).forEach(n => n.read = true);
    saveDB(db);
    renderindexNotifications();
}

function switchReqSubTab(sub, btn) {
    currentReqSubTab = sub;
    document.querySelectorAll(".req-sub-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderindexDashboard();
}

function switchActiveSubTab(sub, btn) {
    currentActiveSubTab = sub;
    document.querySelectorAll(".act-sub-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderindexDashboard();
}

function switchUserSubTab(sub) {
    currentUserSubTab = sub;
    ["active", "deleted", "guests"].forEach(k => {
        document.getElementById(`uSubTab_${k}`)?.classList.toggle("active", k === sub);
        document.getElementById(`users${k.charAt(0).toUpperCase() + k.slice(1)}Panel`)?.classList.toggle("hidden", k !== sub);
    });
    renderUsersAndGuestsPanels();
}

// ==========================================
// 14. إدارة المحافظات والعمولة وأجور النشر وتفاصيل العروض
// ==========================================
function addGovernorateItem() {
    if (!hasPerm("fields_manage")) return alert("ليس لديك صلاحية إدارة المحافظات.");
    const name = document.getElementById("new_gov_name").value.trim();
    const code = document.getElementById("new_gov_code").value.trim().toUpperCase().replace(/[^A-Z]/g, "");
    if (!name || !code) return alert("يرجى إدخال اسم المحافظة ورمزها الإنجليزي (مثل: حمص و HO).");

    const db = getDB();
    db.settings.governorates.push({
        id: "gov_" + Date.now(),
        name,
        code,
        seq: 0
    });
    addAuditLog(db, loggedindex.username, "إضافة محافظة ورمز كود", `${name} (${code})`);
    saveDB(db);

    document.getElementById("new_gov_name").value = "";
    document.getElementById("new_gov_code").value = "";
    renderindexGovernorates();
    populateGovernorateDropdowns();
}

function deleteGovernorateItem(govId) {
    if (!hasPerm("fields_manage")) return;
    const db = getDB();
    db.settings.governorates = (db.settings.governorates || []).filter(g => String(g.id) !== String(govId));
    addAuditLog(db, loggedindex.username, "حذف محافظة", String(govId));
    saveDB(db);
    renderindexGovernorates();
    populateGovernorateDropdowns();
}

function renderindexGovernorates() {
    const db = getDB();
    const box = document.getElementById("indexGovernoratesList");
    if (!box) return;
    const govs = db.settings.governorates || [];
    box.innerHTML = govs.length
        ? govs.map(g => `
            <div class="glass-panel-strong p-3 rounded-2xl border border-white/10 flex items-center justify-between gap-2 text-xs">
                <div>
                    <div class="font-black">${g.name} <span class="font-en text-[#c94717]">(${g.code})</span></div>
                    <div class="text-[10px] opacity-65 font-en mt-0.5">مثال الكود: S${g.code}0001 / B${g.code}0001 • العداد: ${g.seq || 0}</div>
                </div>
                <button type="button" onclick="deleteGovernorateItem('${g.id}')" class="bg-rose-600/20 text-rose-500 px-2.5 py-1 rounded-xl font-bold">حذف</button>
            </div>
        `).join("")
        : `<div class="text-xs opacity-60">لا توجد محافظات مضافة بعد.</div>`;
}

function addListingFeeTier() {
    if (!hasPerm("fields_manage")) return;
    const label = document.getElementById("new_fee_label").value.trim();
    const days = Number(document.getElementById("new_fee_days").value);
    const price = Number(document.getElementById("new_fee_price").value);
    if (!days || days <= 0 || isNaN(price) || price < 0) {
        return alert("يرجى إدخال عدد الأيام والسعر بشكل صحيح.");
    }
    const db = getDB();
    db.settings.listingFeeTiers = db.settings.listingFeeTiers || [];
    db.settings.listingFeeTiers.push({ id: Date.now(), label, days, price });
    addAuditLog(db, loggedindex.username, "إضافة باقة أجور نشر", `${days} يوم — $${price}`);
    saveDB(db);

    document.getElementById("new_fee_label").value = "";
    document.getElementById("new_fee_days").value = "";
    document.getElementById("new_fee_price").value = "";
    renderPublishRulesindex();
}

function deleteListingFeeTier(id) {
    if (!hasPerm("fields_manage")) return;
    const db = getDB();
    db.settings.listingFeeTiers = (db.settings.listingFeeTiers || []).filter(t => String(t.id) !== String(id));
    saveDB(db);
    renderPublishRulesindex();
}

function renderPublishRulesindex() {
    const db = getDB();
    const commEl = document.getElementById("cfg_commissionText");
    const noteEl = document.getElementById("cfg_publishNote");
    if (commEl) commEl.value = db.settings.commissionText || "";
    if (noteEl) noteEl.value = db.settings.publishNote || "";

    const listEl = document.getElementById("indexListingFeeTiersList");
    if (!listEl) return;
    const tiers = db.settings.listingFeeTiers || [];
    listEl.innerHTML = tiers.length
        ? tiers.map(t => `
            <div class="glass-panel p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs">
                <div>
                    <span class="font-black font-en">${t.days} يوم</span> — <span class="font-black font-en text-[#c94717]">$${Number(t.price).toLocaleString()}</span>
                    ${t.label ? `<span class="opacity-70 mr-1">(${t.label})</span>` : ""}
                </div>
                <button type="button" onclick="deleteListingFeeTier(${t.id})" class="bg-rose-600/20 text-rose-500 px-2.5 py-1 rounded-lg font-bold">حذف</button>
            </div>
        `).join("")
        : `<div class="text-xs opacity-60">لا توجد مدد محددة لأجور النشر.</div>`;
}

function savePublishRulesConfig() {
    if (!hasPerm("fields_manage")) return;
    const db = getDB();
    db.settings.commissionText = (document.getElementById("cfg_commissionText")?.value || "").trim();
    db.settings.publishNote = (document.getElementById("cfg_publishNote")?.value || "").trim();
    addAuditLog(db, loggedindex.username, "حفظ إعدادات العمولة وأجور النشر", db.settings.commissionText);
    saveDB(db);
    alert("تم حفظ إعدادات العمولة وأجور النشر بنجاح.");
}

function toggleNewFilterOptionsBox() {
    const type = document.getElementById("new_flt_type")?.value;
    const wrap = document.getElementById("new_flt_options_wrapper");
    if (wrap) wrap.classList.toggle("hidden", type !== "select");
}

function addTempFilterOption() {
    const inp = document.getElementById("new_flt_option_input");
    const val = (inp?.value || "").trim();
    if (!val) return;
    if (!tempFilterOptions.includes(val)) tempFilterOptions.push(val);
    inp.value = "";
    renderTempFilterOptionsChips();
}

function removeTempFilterOption(idx) {
    tempFilterOptions.splice(idx, 1);
    renderTempFilterOptionsChips();
}

function renderTempFilterOptionsChips() {
    const box = document.getElementById("new_flt_options_chips");
    if (!box) return;
    box.innerHTML = tempFilterOptions.map((opt, i) => `
        <span class="spec-chip flex items-center gap-1.5 text-xs">
            <span>${opt}</span>
            <button type="button" onclick="removeTempFilterOption(${i})" class="text-rose-500 font-black">✕</button>
        </span>
    `).join("");
}

function createNewSearchFilter() {
    if (!hasPerm("fields_manage")) return alert("ليس لديك صلاحية إدارة تفاصيل العروض.");
    const market = document.getElementById("filterindexMarketSelect").value;
    const label = document.getElementById("new_flt_label").value.trim();
    const type = document.getElementById("new_flt_type").value;
    const required = document.getElementById("new_flt_required").value === "1";

    if (!label) return alert("يرجى كتابة اسم المربع.");
    if (type === "select" && tempFilterOptions.length === 0) {
        return alert("يرجى إضافة خيار واحد على الأقل للقائمة المنسدلة.");
    }

    const db = getDB();
    if (!db.settings.searchFilters[market]) db.settings.searchFilters[market] = [];
    db.settings.searchFilters[market].push({
        id: "flt_" + Date.now(),
        label,
        placeholder: label,
        type,
        required,
        options: type === "select" ? [...tempFilterOptions] : []
    });

    addAuditLog(db, loggedindex.username, "إضافة مربع تفاصيل وعرض", `${label} (${market})`);
    saveDB(db);

    document.getElementById("new_flt_label").value = "";
    tempFilterOptions = [];
    renderTempFilterOptionsChips();
    renderindexFiltersManager();
}

function deleteSearchFilter(market, filterId) {
    if (!hasPerm("fields_manage")) return;
    const db = getDB();
    db.settings.searchFilters[market] = (db.settings.searchFilters[market] || []).filter(f => f.id !== filterId);
    addAuditLog(db, loggedindex.username, "حذف مربع تفاصيل", `${filterId} (${market})`);
    saveDB(db);
    renderindexFiltersManager();
}

function editOptionToExistingFilter(market, filterId, optionhome) {
    if (!hasPerm("fields_manage")) return;
    const db = getDB(), flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt || !flt.options?.[optionhome]) return;
    const value = prompt("تعديل اسم الخيار:", flt.options[optionhome]);
    if (!value || !value.trim()) return;
    flt.options[optionhome] = value.trim();
    saveDB(db); renderindexFiltersManager();
}
function deleteOptionFromExistingFilter(market, filterId, optionhome) {
    if (!hasPerm("fields_manage")) return;
    const db = getDB(), flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt || !Array.isArray(flt.options)) return;
    if (!confirm("هل تريد حذف هذا الخيار من القائمة؟")) return;
    flt.options.splice(optionhome, 1);
    saveDB(db); renderindexFiltersManager();
}
function renameSearchFilter(market, filterId) {
    if (!hasPerm("fields_manage")) return;
    const db = getDB(), flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt) return;
    const value = prompt("اسم حقل التفاصيل:", flt.label);
    if (!value || !value.trim()) return;
    flt.label = value.trim(); flt.placeholder = flt.label;
    saveDB(db); renderindexFiltersManager();
}

function addOptionToExistingFilter(market, filterId) {
    const inp = document.getElementById(`add_opt_inp_${filterId}`);
    const val = (inp?.value || "").trim();
    if (!val) return;
    const db = getDB();
    const flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt) return;
    if (!Array.isArray(flt.options)) flt.options = [];
    if (!flt.options.includes(val)) flt.options.push(val);
    saveDB(db);
    if (inp) inp.value = "";
    renderindexFiltersManager();
}

function renderindexFiltersManager() {
    const db = getDB();
    const market = document.getElementById("filterindexMarketSelect")?.value || "cars";
    const listEl = document.getElementById("indexFiltersListContainer");
    if (!listEl) return;

    const fields = (db.settings.searchFilters && db.settings.searchFilters[market]) || [];
    if (fields.length === 0) {
        listEl.innerHTML = `<div class="glass-panel p-4 rounded-2xl text-center text-xs opacity-65">لا توجد مربعات تفاصيل إضافية لهذا القسم بعد.</div>`;
        return;
    }

    const typeLabels = { text: "نص", number: "رقم", select: "قائمة منسدلة" };
    listEl.innerHTML = fields.map(f => `
        <div class="glass-panel-strong p-4 rounded-2xl border border-white/10 space-y-2.5 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="font-black text-sm">${f.label}</span>
                    <span class="spec-chip text-[#c94717]">${typeLabels[f.type] || f.type}</span>
                    <button type="button" onclick="renameSearchFilter('${market}','${f.id}')" class="nav-pill px-2.5 py-1 rounded-xl font-bold">تعديل الاسم</button>
                    <span class="spec-chip">${f.required ? "إجباري" : "اختياري"}</span>
                </div>
                <button type="button" onclick="deleteSearchFilter('${market}', '${f.id}')" class="bg-rose-600/20 text-rose-500 px-3 py-1 rounded-xl font-bold">حذف المربع</button>
            </div>
            ${f.type === "select" ? `
                <div class="pt-2 border-t border-white/10 space-y-2">
                    <div class="flex flex-wrap gap-1.5">
                        ${(f.options || []).map((o,oi) => `<span class="spec-chip inline-flex items-center gap-1.5">${escapeHtml(o)}<button type="button" onclick="editOptionToExistingFilter('${market}','${f.id}',${oi})" class="text-[#c94717] font-black">تعديل</button><button type="button" onclick="deleteOptionFromExistingFilter('${market}','${f.id}',${oi})" class="text-rose-500 font-black">×</button></span>`).join("")}
                    </div>
                    <div class="flex gap-2 max-w-sm">
                        <input type="text" id="add_opt_inp_${f.id}" placeholder="إضافة خيار جديد..." class="glass-input flex-1 py-1.5 text-xs">
                        <button type="button" onclick="addOptionToExistingFilter('${market}', '${f.id}')" class="brand-accent-bg px-3 py-1.5 rounded-xl text-xs font-bold">+ إضافة</button>
                    </div>
                </div>
            ` : ""}
        </div>
    `).join("");
}

// ==========================================
// 15. تفاصيل قسم المهن (إدارة شجرة الأب ← الابن ← الحفيد)
// ==========================================
function addProfessionParentNode() {
    if (!hasPerm("fields_manage")) return alert("ليس لديك صلاحية إدارة المهن.");
    const market = document.getElementById("profTreeMarketSelect").value;
    const name = document.getElementById("new_prof_parent_name").value.trim();
    if (!name) return alert("يرجى إدخال اسم الفئة (الابن).");

    const db = getDB();
    db.settings.professionsTree[market] = db.settings.professionsTree[market] || [];
    db.settings.professionsTree[market].push({
        id: "p_" + Date.now(),
        name,
        children: []
    });
    addAuditLog(db, loggedindex.username, "إضافة فئة مهنة", `${name} (${market})`);
    saveDB(db);

    document.getElementById("new_prof_parent_name").value = "";
    renderindexProfessionsTree();
}

function renameProfessionParentNode(parentId) {
    if (!hasPerm("fields_manage")) return;
    const market = document.getElementById("profTreeMarketSelect").value;
    const db = getDB(), node = (db.settings.professionsTree[market] || []).find(n => String(n.id) === String(parentId));
    if (!node) return;
    const name = prompt("اسم الفئة الجديد:", node.name);
    if (!name || !name.trim()) return;
    node.name = name.trim(); saveDB(db); renderindexProfessionsTree();
}
function addProfessionChildNode(parentId) {
    if (!hasPerm("fields_manage")) return;
    const market = document.getElementById("profTreeMarketSelect").value;
    const name = (document.getElementById(`new_child_inp_${parentId}`)?.value || "").trim();
    if (!name) return alert("اكتب اسم الفرع أولاً.");
    const db = getDB(), parent = (db.settings.professionsTree[market] || []).find(n => String(n.id) === String(parentId));
    if (!parent) return;
    parent.children = parent.children || [];
    if (parent.children.some(c => c.name === name)) return alert("هذا الفرع موجود مسبقاً.");
    parent.children.push({ id: "c_" + Date.now(), name, children: [] });
    saveDB(db); renderindexProfessionsTree();
}
function renameProfessionChildNode(parentId, childId) {
    const market = document.getElementById("profTreeMarketSelect").value, db = getDB();
    const parent = (db.settings.professionsTree[market] || []).find(n => String(n.id) === String(parentId));
    const child = parent?.children?.find(c => String(c.id) === String(childId));
    if (!child) return;
    const name = prompt("اسم الفرع الجديد:", child.name);
    if (!name || !name.trim()) return;
    child.name = name.trim(); saveDB(db); renderindexProfessionsTree();
}
function deleteProfessionChildNode(parentId, childId) {
    if (!hasPerm("fields_manage")) return;
    const market = document.getElementById("profTreeMarketSelect").value, db = getDB();
    const parent = (db.settings.professionsTree[market] || []).find(n => String(n.id) === String(parentId));
    if (!parent) return;
    parent.children = (parent.children || []).filter(c => String(c.id) !== String(childId));
    saveDB(db); renderindexProfessionsTree();
}
function addProfessionGrandchildNode(parentId, childId) {
    if (!hasPerm("fields_manage")) return;
    const market = document.getElementById("profTreeMarketSelect").value;
    const inp = document.getElementById(`new_gc_inp_${childId}`);
    const name = (inp?.value || "").trim();
    if (!name) return alert("يرجى إدخال اسم التخصص.");
    const db = getDB(), parent = (db.settings.professionsTree[market] || []).find(n => String(n.id) === String(parentId));
    const child = parent?.children?.find(c => String(c.id) === String(childId));
    if (!child) return;
    child.children = child.children || [];
    if (!child.children.includes(name)) child.children.push(name);
    saveDB(db); renderindexProfessionsTree();
}
function renameProfessionGrandchildNode(parentId, childId, grandIdx) {
    const market = document.getElementById("profTreeMarketSelect").value, db = getDB();
    const parent = (db.settings.professionsTree[market] || []).find(n => String(n.id) === String(parentId));
    const child = parent?.children?.find(c => String(c.id) === String(childId));
    if (!child || !child.children?.[grandIdx]) return;
    const name = prompt("اسم التخصص الجديد:", child.children[grandIdx]);
    if (!name || !name.trim()) return;
    child.children[grandIdx] = name.trim(); saveDB(db); renderindexProfessionsTree();
}
function removeProfessionGrandchildNode(parentId, childId, grandIdx) {
    if (!hasPerm("fields_manage")) return;
    const market = document.getElementById("profTreeMarketSelect").value, db = getDB();
    const parent = (db.settings.professionsTree[market] || []).find(n => String(n.id) === String(parentId));
    const child = parent?.children?.find(c => String(c.id) === String(childId));
    if (!child) return;
    child.children.splice(grandIdx, 1); saveDB(db); renderindexProfessionsTree();
}
function deleteProfessionParentNode(parentId) {
    if (!hasPerm("fields_manage")) return;
    const market = document.getElementById("profTreeMarketSelect").value, db = getDB();
    db.settings.professionsTree[market] = (db.settings.professionsTree[market] || []).filter(n => String(n.id) !== String(parentId));
    saveDB(db); renderindexProfessionsTree();
}
function renderindexProfessionsTree() {
    const db = getDB(), market = document.getElementById("profTreeMarketSelect")?.value || "cars";
    const box = document.getElementById("indexProfessionsTreeContainer");
    if (!box) return;
    const nodes = (db.settings.professionsTree && db.settings.professionsTree[market]) || [];
    if (!nodes.length) {
        box.innerHTML = `<div class="glass-panel p-4 rounded-2xl text-center text-xs opacity-65">لا توجد فئات مهن مضافة في هذا القسم بعد.</div>`;
        return;
    }
    box.innerHTML = nodes.map(parent => `
        <div class="glass-panel-strong p-4 rounded-2xl border border-white/10 space-y-3 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="font-black text-sm text-[#c94717]">${escapeHtml(parent.name)}</div>
                <div class="flex gap-1.5"><button onclick="renameProfessionParentNode('${parent.id}')" class="nav-pill px-3 py-1 rounded-xl">تعديل الفئة</button><button onclick="deleteProfessionParentNode('${parent.id}')" class="bg-rose-600/20 text-rose-500 px-3 py-1 rounded-xl font-bold">حذف</button></div>
            </div>
            <div class="flex gap-2"><input id="new_child_inp_${parent.id}" class="glass-input flex-1" placeholder="إضافة فرع تحت ${escapeAttr(parent.name)}"><button onclick="addProfessionChildNode('${parent.id}')" class="brand-accent-bg px-3 py-1.5 rounded-xl">+ إضافة فرع</button></div>
            ${(parent.children || []).map(child => `
                <div class="profession-tree-level glass-panel p-3 rounded-xl space-y-2">
                    <div class="flex flex-wrap justify-between gap-2"><b>${escapeHtml(child.name)}</b><div class="flex gap-1"><button onclick="renameProfessionChildNode('${parent.id}','${child.id}')" class="nav-pill px-2 py-1 rounded-lg">تعديل</button><button onclick="deleteProfessionChildNode('${parent.id}','${child.id}')" class="text-rose-500 px-2 py-1">حذف</button></div></div>
                    <div class="flex gap-2"><input id="new_gc_inp_${child.id}" class="glass-input flex-1" placeholder="إضافة تخصص تحت ${escapeAttr(child.name)}"><button onclick="addProfessionGrandchildNode('${parent.id}','${child.id}')" class="brand-accent-bg px-3 py-1.5 rounded-xl">+ تخصص</button></div>
                    <div class="flex flex-wrap gap-1.5">${(child.children || []).map((gc,i)=>`<span class="spec-chip inline-flex gap-1 items-center">${escapeHtml(gc)}<button onclick="renameProfessionGrandchildNode('${parent.id}','${child.id}',${i})" class="text-[#c94717]">تعديل</button><button onclick="removeProfessionGrandchildNode('${parent.id}','${child.id}',${i})" class="text-rose-500">×</button></span>`).join("") || `<span class="opacity-55">لا توجد تخصصات فرعية.</span>`}</div>
                </div>
            `).join("")}
        </div>
    `).join("");
}

// ==========================================
// 16. إدارة الإعلانات (سرعة شريط عامة + عدّاد وقت حقيقي + إيقاف بدون حذف + تجديد + تعديل مدمج)
// ==========================================
function renderPromosindexSection() {
    syncExpiredAdsState();
    const db = getDB();

    const speedEl = document.getElementById("cfg_globalStripSpeed");
    if (speedEl) speedEl.value = db.settings.globalStripSpeedSec ?? 18;
    document.getElementById("cfg_repeatExtraPrice").value = db.settings.repeatExtraPrice ?? 5;
    document.getElementById("cfg_shamcashAcc").value = db.settings.shamcashAccount || "";

    const pkgList = document.getElementById("indexPromoPackagesList");
    const pkgs = db.settings.promoPackages || [];
    pkgList.innerHTML = pkgs.length
        ? pkgs.map((p, idx) => `
            <div class="glass-panel-strong p-3 rounded-2xl border border-white/10 flex items-center justify-between gap-2 text-xs">
                <div>
                    <div class="font-black">${p.label || `باقة ${p.hours} ساعة`}</div>
                    <div class="font-en text-[#c94717] font-extrabold mt-0.5">${p.hours} ساعة — $${Number(p.price).toLocaleString()}</div>
                </div>
                <button type="button" onclick="deletePromoPackageItem(${idx})" class="bg-rose-600/20 text-rose-500 px-2.5 py-1 rounded-xl font-bold">حذف</button>
            </div>
        `).join("")
        : `<div class="col-span-full text-xs opacity-60">لا توجد باقات مضافة حالياً.</div>`;

    const payList = document.getElementById("indexPaymentMethodsList");
    const methods = db.settings.paymentMethods || [];
    payList.innerHTML = methods.map((m, idx) => `
        <div class="glass-panel-strong p-3 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
                <span class="font-black">${m.name}</span>
                ${m.note ? `<span class="opacity-70 mr-2 font-en">(${m.note})</span>` : ""}
            </div>
            <div class="flex items-center gap-1.5">
                <button type="button" onclick="editPaymentMethodItem(${idx})" class="nav-pill px-2.5 py-1 rounded-xl font-bold">تعديل</button>
                <button type="button" onclick="deletePaymentMethodItem(${idx})" class="bg-rose-600/20 text-rose-500 px-2.5 py-1 rounded-xl font-bold">حذف</button>
            </div>
        </div>
    `).join("");

    const bannersList = document.getElementById("promoBannersindexList");
    const banners = db.promoBanners || [];
    const nowMs = Date.now();

    bannersList.innerHTML = banners.length
        ? banners.map(b => {
            const startMs = new Date(b.startedAt || b.createdAt || nowMs).getTime();
            const totalMs = Number(b.durationHours || 24) * 3600 * 1000;
            const remMs = Math.max(0, (startMs + totalMs) - nowMs);
            const remHours = Math.floor(remMs / 3600000);
            const remMins = Math.floor((remMs % 3600000) / 60000);
            const isPaused = Boolean(b.pausedByindex || b.expiredStopped);
            const timeLabel = isPaused
                ? (b.expiredStopped ? "متوقف (انتهى الوقت)" : "متوقف يدوياً")
                : `متبقي: ${remHours}س و ${remMins}د`;

            return `
                <div class="glass-panel p-4 rounded-2xl border ${isPaused ? 'border-amber-500/40' : 'border-white/10'} space-y-3 text-xs">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            <img src="${b.image}" onclick="openImageLightbox('${b.image}')" class="w-16 h-12 rounded-xl object-cover cursor-zoom-in shrink-0">
                            <div class="min-w-0">
                                <div class="font-black truncate">${b.title}</div>
                                <div class="flex flex-wrap items-center gap-1.5 mt-1 font-en">
                                    <span class="spec-chip text-[#c94717]">${timeLabel}</span>
                                    <span class="spec-chip">تكرار: ${b.repeatWeight || 0}</span>
                                    <span class="spec-chip">${Number(b.isPinned) === 1 ? "مثبت ★" : "متحرك"}</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex flex-wrap gap-1.5">
                            <button type="button" onclick="toggleInlinePromoEditor('${b.id}')" class="nav-pill px-3 py-1.5 rounded-xl font-bold">تعديل</button>
                            <button type="button" onclick="togglePausePromoBanner('${b.id}')" class="px-3 py-1.5 rounded-xl font-bold ${isPaused ? 'bg-emerald-600 text-white' : 'bg-amber-500/20 text-amber-500'}">
                                ${isPaused ? 'تفعيل / تجديد' : 'إيقاف'}
                            </button>
                            <button type="button" onclick="renewPromoBannerHours('${b.id}', 24)" class="bg-sky-600/20 text-sky-400 px-3 py-1.5 rounded-xl font-bold">+24س</button>
                            <button type="button" onclick="deletePromoBanner('${b.id}')" class="bg-rose-600 text-white px-3 py-1.5 rounded-xl font-bold">حذف</button>
                        </div>
                    </div>

                    <!-- لوحة تعديل مدمجة داخل الإعلان نفسه بدون نوافذ منبثقة -->
                    <div id="inlinePromoEditor_${b.id}" class="hidden pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                        <div>
                            <label class="block text-[10px] font-bold mb-1">العنوان</label>
                            <input type="text" id="edit_p_title_${b.id}" value="${escapeAttr(b.title)}" class="glass-input w-full text-xs py-1.5">
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold mb-1">المدة (ساعات)</label>
                            <input type="number" id="edit_p_hours_${b.id}" value="${b.durationHours}" min="0.1" step="any" class="glass-input w-full font-en text-xs py-1.5">
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold mb-1">التكرار الإضافي</label>
                            <input type="number" id="edit_p_rep_${b.id}" value="${b.repeatWeight || 0}" min="0" max="10" class="glass-input w-full font-en text-xs py-1.5">
                        </div>
                        <div class="flex gap-1.5">
                            <select id="edit_p_pin_${b.id}" class="glass-input flex-1 text-xs py-1.5">
                                <option value="0" ${Number(b.isPinned) !== 1 ? "selected" : ""}>متحرك</option>
                                <option value="1" ${Number(b.isPinned) === 1 ? "selected" : ""}>مثبت</option>
                            </select>
                            <button type="button" onclick="saveInlinePromoEdit('${b.id}')" class="brand-accent-bg px-3 py-1.5 rounded-xl font-extrabold">حفظ</button>
                        </div>
                    </div>
                </div>
            `;
        }).join("")
        : `<div class="glass-panel p-4 rounded-2xl text-center text-xs opacity-60">لا توجد إعلانات حالية.</div>`;
}

function toggleInlinePromoEditor(id) {
    document.getElementById(`inlinePromoEditor_${id}`)?.classList.toggle("hidden");
}

function saveInlinePromoEdit(id) {
    if (!hasPerm("promo_manage")) return alert("ليس لديك صلاحية تعديل الإعلانات.");
    const db = getDB();
    const ad = (db.promoBanners || []).find(b => String(b.id) === String(id));
    if (!ad) return;

    const newTitle = document.getElementById(`edit_p_title_${id}`).value.trim();
    const newHours = Number(document.getElementById(`edit_p_hours_${id}`).value);
    const newRep = Math.max(0, Math.min(10, Number(document.getElementById(`edit_p_rep_${id}`).value)));
    const isPinned = Number(document.getElementById(`edit_p_pin_${id}`).value) === 1;

    if (isPinned) {
        db.promoBanners.forEach(item => {
            if (String(item.id) !== String(id)) item.isPinned = 0;
        });
    }

    ad.title = newTitle || ad.title;
    ad.durationHours = newHours > 0 ? newHours : ad.durationHours;
    ad.repeatWeight = newRep;
    ad.isPinned = isPinned ? 1 : 0;

    addAuditLog(db, loggedindex.username, "تعديل إعلان من لوحة الإعلانات", ad.title);
    saveDB(db);
    renderPromosindexSection();
}

function togglePausePromoBanner(id) {
    if (!hasPerm("promo_manage")) return;
    const db = getDB();
    const ad = (db.promoBanners || []).find(b => String(b.id) === String(id));
    if (!ad) return;

    const currentlyStopped = Boolean(ad.pausedByindex || ad.expiredStopped);
    if (currentlyStopped) {
        ad.pausedByindex = false;
        ad.expiredStopped = false;
        ad.expiringSoonNotified = false;
        ad.startedAt = new Date().toISOString();
        addAuditLog(db, loggedindex.username, "تفعيل وتجديد وقت إعلان", ad.title);
    } else {
        ad.pausedByindex = true;
        addAuditLog(db, loggedindex.username, "إيقاف إعلان مؤقتاً", ad.title);
    }
    saveDB(db);
    renderPromosindexSection();
}

function renewPromoBannerHours(id, extraHours) {
    if (!hasPerm("promo_manage")) return;
    const db = getDB();
    const ad = (db.promoBanners || []).find(b => String(b.id) === String(id));
    if (!ad) return;
    ad.pausedByindex = false;
    ad.expiredStopped = false;
    ad.expiringSoonNotified = false;
    ad.startedAt = new Date().toISOString();
    ad.durationHours = Number(ad.durationHours || 24) + Number(extraHours || 24);
    addAuditLog(db, loggedindex.username, "تجديد مدة إعلان", `${ad.title} (+${extraHours}س)`);
    saveDB(db);
    renderPromosindexSection();
}

function addPromoPackageItem() {
    if (!hasPerm("promo_pricing")) return alert("ليس لديك صلاحية تعديل الباقات.");
    const label = document.getElementById("new_pkg_label").value.trim();
    const hours = Number(document.getElementById("new_pkg_hours").value);
    const price = Number(document.getElementById("new_pkg_price").value);
    if (!hours || hours <= 0 || isNaN(price) || price < 0) return alert("يرجى إدخال مدة صحيحة وسعر صحيح.");

    const db = getDB();
    db.settings.promoPackages.push({ label: label || `${hours} ساعة`, hours, price });
    addAuditLog(db, loggedindex.username, "إضافة باقة إعلان", `${hours}س — $${price}`);
    saveDB(db);

    document.getElementById("new_pkg_label").value = "";
    document.getElementById("new_pkg_hours").value = "";
    document.getElementById("new_pkg_price").value = "";
    renderPromosindexSection();
}

function deletePromoPackageItem(idx) {
    if (!hasPerm("promo_pricing")) return;
    const db = getDB();
    db.settings.promoPackages.splice(idx, 1);
    saveDB(db);
    renderPromosindexSection();
}

function addPaymentMethodItem() {
    if (!hasPerm("promo_pricing")) return alert("ليس لديك صلاحية إدارة طرق الدفع.");
    const name = document.getElementById("new_pay_name").value.trim();
    const note = document.getElementById("new_pay_note").value.trim();
    if (!name) return alert("يرجى إدخال اسم طريقة الدفع.");

    const db = getDB();
    db.settings.paymentMethods.push({ id: "pay_" + Date.now(), name, note });
    addAuditLog(db, loggedindex.username, "إضافة طريقة دفع", name);
    saveDB(db);

    document.getElementById("new_pay_name").value = "";
    document.getElementById("new_pay_note").value = "";
    renderPromosindexSection();
}

function editPaymentMethodItem(idx) {
    if (!hasPerm("promo_pricing")) return;
    const db = getDB();
    const item = db.settings.paymentMethods[idx];
    if (!item) return;
    const newName = prompt("تعديل اسم طريقة الدفع:", item.name);
    if (newName === null || !newName.trim()) return;
    const newNote = prompt("تعديل الملاحظة أو رقم الحساب (اختياري):", item.note || "");
    item.name = newName.trim();
    item.note = (newNote || "").trim();
    addAuditLog(db, loggedindex.username, "تعديل طريقة دفع", item.name);
    saveDB(db);
    renderPromosindexSection();
}

function deletePaymentMethodItem(idx) {
    if (!hasPerm("promo_pricing")) return;
    const db = getDB();
    db.settings.paymentMethods.splice(idx, 1);
    saveDB(db);
    renderPromosindexSection();
}

function savePromoPricingConfig() {
    if (!hasPerm("promo_pricing")) return alert("ليس لديك صلاحية تعديل إعدادات الأسعار.");
    const db = getDB();
    const speedVal = Number(document.getElementById("cfg_globalStripSpeed")?.value || 18);
    db.settings.globalStripSpeedSec = Math.max(3, Math.min(120, speedVal));
    db.settings.repeatExtraPrice = Math.max(0, Number(document.getElementById("cfg_repeatExtraPrice").value || 0));
    db.settings.shamcashAccount = document.getElementById("cfg_shamcashAcc").value.trim();
    const qrData = document.getElementById("cfg_shamcashQrData").value.trim();
    if (qrData) db.settings.shamcashQrImage = qrData;

    addAuditLog(db, loggedindex.username, "حفظ إعدادات الإعلانات والسرعة والدفع", `سرعة الشريط: ${db.settings.globalStripSpeedSec}ث`);
    saveDB(db);
    renderPromosindexSection();
    alert("تم حفظ إعدادات الإعلانات وسرعة الشريط وطرق الدفع بنجاح.");
}

function resetPromoindexForm() {
    document.getElementById("promo_edit_id").value = "";
    document.getElementById("adm_promo_title").value = "";
    document.getElementById("adm_promo_durationHours").value = "6";
    document.getElementById("adm_promo_repeatWeight").value = "0";
    document.getElementById("adm_promo_pinned").value = "0";
    document.getElementById("adm_promo_link").value = "";
    document.getElementById("adm_promo_imgData").value = "";
    const fileEl = document.getElementById("adm_promo_imgFile");
    if (fileEl) fileEl.value = "";
}

function saveindexPromoBanner(e) {
    e.preventDefault();
    if (!hasPerm("promo_manage")) return alert("ليس لديك صلاحية إدارة الإعلانات.");
    const db = getDB();
    const title = document.getElementById("adm_promo_title").value.trim();
    const durationHours = Math.max(0.1, Number(document.getElementById("adm_promo_durationHours").value || 6));
    const repeatWeight = Math.max(0, Math.min(10, Number(document.getElementById("adm_promo_repeatWeight").value || 0)));
    const isPinned = Number(document.getElementById("adm_promo_pinned").value) === 1;
    const link = document.getElementById("adm_promo_link").value.trim();
    const imgData = document.getElementById("adm_promo_imgData").value.trim();

    if (!imgData) {
        return alert("يرجى اختيار صورة الإعلان.");
    }

    if (isPinned) {
        db.promoBanners.forEach(item => { item.isPinned = 0; });
    }

    const nowIso = new Date().toISOString();
    db.promoBanners.unshift({
        id: "prm_" + Date.now(),
        title,
        desc: title,
        image: imgData,
        link,
        durationHours,
        repeatWeight,
        isPinned: isPinned ? 1 : 0,
        pausedByindex: false,
        expiredStopped: false,
        expiringSoonNotified: false,
        startedAt: nowIso,
        createdAt: nowIso,
        createdBy: loggedindex.username
    });

    addAuditLog(db, loggedindex.username, "إضافة إعلان مباشر", `${title} (${durationHours}س • تكرار ${repeatWeight})`);
    saveDB(db);
    resetPromoindexForm();
    renderPromosindexSection();
    alert("تم نشر الإعلان في الشريط بنجاح.");
}

function deletePromoBanner(id) {
    if (!hasPerm("promo_manage")) return alert("ليس لديك صلاحية حذف الإعلانات.");
    const db = getDB();
    db.promoBanners = (db.promoBanners || []).filter(b => String(b.id) !== String(id));
    addAuditLog(db, loggedindex.username, "حذف إعلان من الشريط", String(id));
    saveDB(db);
    renderPromosindexSection();
}

function approvePromoOrder(orderId) {
    if (!hasPerm("promo_manage")) return alert("ليس لديك صلاحية اعتماد طلبات الإعلانات.");
    const db = getDB();
    const order = (db.promoOrders || []).find(o => o.id === orderId);
    if (!order) return;

    order.status = "approved";
    order.approvedBy = loggedindex.username;
    order.approvedAt = nowStamp();

    const nowIso = new Date().toISOString();
    db.promoBanners.unshift({
        id: "prm_" + Date.now(),
        title: order.title || order.desc,
        desc: order.desc,
        image: order.image,
        link: order.link || "",
        durationHours: Number(order.durationHours || 24),
        repeatWeight: Math.max(0, Number(order.repeatCount || 0)),
        isPinned: 0,
        pausedByindex: false,
        expiredStopped: false,
        expiringSoonNotified: false,
        startedAt: nowIso,
        createdAt: nowIso,
        createdBy: order.accountUsername || loggedindex.username
    });

    if (order.accountUsername) {
        pushUserNotification(db, order.accountUsername, `تمت الموافقة على إعلانك ونشره في الشريط (${order.title}).`, "cars");
    }

    addAuditLog(db, loggedindex.username, "اعتماد طلب إعلان ونشره", order.title);
    saveDB(db);
    renderindexDashboard();
}

function rejectPromoOrder(orderId) {
    if (!hasPerm("promo_manage")) return alert("ليس لديك صلاحية رفض طلبات الإعلانات.");
    const db = getDB();
    const order = (db.promoOrders || []).find(o => o.id === orderId);
    if (order) {
        order.status = "rejected";
        if (order.accountUsername) {
            pushUserNotification(db, order.accountUsername, `نعتذر، لم يتم اعتماد طلب إعلانك (${order.title}).`, "cars");
        }
    }
    addAuditLog(db, loggedindex.username, "رفض طلب إعلان", String(orderId));
    saveDB(db);
    renderindexDashboard();
}

// ==========================================
// 17. الإضافة المباشرة للأدمن (حقول اختيارية بالكامل + كود تلقائي حسب المحافظة)
// ==========================================
function toggleDirectAddFields() {
    const t = document.getElementById("dir_type").value;
    document.getElementById("dir_listingFields").classList.toggle("hidden", t !== "cars" && t !== "realestate");
    document.getElementById("dir_serviceFields").classList.toggle("hidden", t !== "services");
    document.getElementById("dir_tipFields").classList.toggle("hidden", t !== "tips");

    if (t === "cars" || t === "realestate") {
        document.getElementById("dirCarMileageBox")?.classList.toggle("hidden", t !== "cars");
        renderDynamicFieldsForForm("dirDynamicCustomFields", t, "dir-custom-field");
    }
}

function submitDirectindexItem(e) {
    e.preventDefault();
    if (!hasPerm("dir_add")) return alert("ليس لديك صلاحية الإضافة المباشرة.");
    const db = getDB();
    const t = document.getElementById("dir_type").value;
    const stamp = nowStamp();

    if (t === "cars" || t === "realestate") {
        const govId = document.getElementById("dir_governorate")?.value || "";
        if (!govId) return alert("اختيار المحافظة إجباري لتوليد كود العرض.");
        const govObj = (db.settings.governorates || []).find(g => String(g.id) === String(govId));
        const govName = govObj ? govObj.name : "";

        let mileageText = "";
        if (t === "cars") {
            const unit = document.getElementById("dir_mileageUnit")?.value || "KM";
            const val = (document.getElementById("dir_mileageValue")?.value || "").trim();
            if (val) mileageText = `${unit} ${Number(val).toLocaleString()}`;
        }

        const fallbackImg = t === "cars"
            ? "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=900&q=85"
            : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85";

        let orderedImages = [...indexDirectImages];
        if (orderedImages.length > 0 && indexDirectCoverhome > 0 && indexDirectCoverhome < orderedImages.length) {
            const [coverImg] = orderedImages.splice(indexDirectCoverhome, 1);
            orderedImages.unshift(coverImg);
        }
        if (orderedImages.length === 0) orderedImages = [fallbackImg];

        const customFieldsData = {};
        document.querySelectorAll(".dir-custom-field").forEach(el => {
            const fid = el.getAttribute("data-filter-id");
            if (fid && el.value.trim()) customFieldsData[fid] = el.value.trim();
        });

        const code = generateStructuredListingCode(db, t, govId);
        const title = document.getElementById("dir_title").value.trim() || (t === "cars" ? "عرض سيارة" : "عرض عقار");
        const price = Number(document.getElementById("dir_price").value || 0);
        const publishMode = document.getElementById("dir_publishMode").value;
        const isUrgent = document.getElementById("dir_isUrgent").checked;

        db.listings.unshift({
            id: Date.now(),
            code,
            category: t,
            govId,
            govName,
            mileageText,
            status: "approved",
            isUrgent,
            publishMode,
            feeHours: publishMode === "fee" ? Math.max(1, Number(document.getElementById("dir_feeHours")?.value || 24)) : 0,
            feeStartedAt: publishMode === "fee" ? new Date().toISOString() : "",
            feeExpiresAt: publishMode === "fee" ? Date.now() + Math.max(1, Number(document.getElementById("dir_feeHours")?.value || 24)) * 3600000 : null,
            feePaused: false,
            feeRemainingMs: null,
            feeExpiringSoonNotified: false,
            hiddenFromUsers: false,
            title,
            price,
            image: orderedImages[0],
            images: orderedImages,
            customFields: customFieldsData,
            desc: document.getElementById("dir_desc").value.trim(),
            ownerName: document.getElementById("dir_ownerName").value.trim() || loggedindex.name,
            ownerPhone: document.getElementById("dir_ownerPhone").value.replace(/[^\d]/g, "").trim(),
            createdAt: stamp,
            createdBy: loggedindex.username,
            addedByindex: true,
            approvedBy: loggedindex.username,
            approvedAt: stamp
        });

        pushUserNotification(db, "*", `تمت إضافة عرض جديد (${title}) بكود (${code}) في قسم ${t === "cars" ? "السيارات" : "العقارات"}.`, t);
        addAuditLog(db, loggedindex.username, "إضافة عرض مباشر من الأدمن", `${title} (${code})`);
    } else if (t === "services") {
        const cat = document.getElementById("dir_srv_category").value;
        const parentCategory = document.getElementById("dir_srv_parent")?.value || "";
        const childCategory = document.getElementById("dir_srv_child")?.value || "";
        const subSpecialty = document.getElementById("dir_srv_grandchild")?.value || "";
        const name = document.getElementById("dir_srv_name").value.trim() || "مهنة معتمدة";
        const job = [parentCategory, childCategory, subSpecialty].filter(Boolean).join(" / ") || name;
        const govName = document.getElementById("dir_srv_gov")?.value || "";

        db.services.unshift({
            id: Date.now(),
            category: cat,
            parentCategory,
            childCategory,
            subSpecialty,
            status: "approved",
            name,
            job,
            govName,
            city: document.getElementById("dir_srv_city").value.trim() || govName,
            phone: document.getElementById("dir_srv_phone").value.replace(/[^\d]/g, "").trim(),
            details: document.getElementById("dir_srv_details").value.trim(),
            createdAt: stamp,
            createdBy: loggedindex.username,
            addedByindex: true,
            approvedBy: loggedindex.username,
            approvedAt: stamp
        });

        pushUserNotification(db, "*", `تمت إضافة مهنة جديدة (${name}) في دليل المهن.`, "services");
        addAuditLog(db, loggedindex.username, "إضافة مهنة مباشرة من الأدمن", name);
    } else if (t === "tips") {
        const cat = document.getElementById("dir_tip_cat").value;
        const title = document.getElementById("dir_tip_title").value.trim() || "نصيحة إرشادية";
        db.tips.unshift({
            id: Date.now(),
            category: cat,
            title,
            body: document.getElementById("dir_tip_body").value.trim(),
            status: "approved",
            createdAt: stamp,
            createdBy: loggedindex.username,
            addedByindex: true,
            approvedBy: loggedindex.username,
            approvedAt: stamp
        });

        pushUserNotification(db, "*", `تم نشر نصيحة جديدة: ${title}`, "tips");
        addAuditLog(db, loggedindex.username, "إضافة نصيحة مباشرة من الأدمن", title);
    }

    saveDB(db);
    e.target.reset();
    indexDirectImages = [];
    indexDirectCoverhome = 0;
    renderindexDirectImagesPreview();
    renderindexDashboard();
    alert("تم النشر المباشر وحفظ العنصر بنجاح.");
}

// ==========================================
// 18. عرض وتعديل وحذف العروض والطلبات (تعديل مدمج داخل الصفحة دون نوافذ منبثقة)
// ==========================================
function renderindexDashboard() {
    if (!loggedindex) return;
    syncExpiredAdsState();
    const db = getDB();
    renderindexNotifications();

    const pendingListings = db.listings.filter(i => i.status === "pending");
    const pendingServices = db.services.filter(i => i.status === "pending");
    const pendingTips = db.tips.filter(i => i.status === "pending");
    const pendingAds = (db.promoOrders || []).filter(o => o.status === "pending");

    const activeListings = db.listings.filter(i => i.status !== "pending" && i.status !== "rejected");
    const activeServices = db.services.filter(i => i.status !== "pending" && i.status !== "rejected");
    const activeTips = db.tips.filter(i => i.status !== "pending" && i.status !== "rejected");

    document.getElementById("admStatPending").innerText = pendingListings.length + pendingServices.length + pendingTips.length + pendingAds.length;
    document.getElementById("admStatActive").innerText = activeListings.length + activeServices.length + activeTips.length;
    document.getElementById("admStatViews").innerText = Number(db.realViews || 0).toLocaleString();
    document.getElementById("admStatUniqueDevices").innerText = `أجهزة فريدة: ${(db.uniqueDeviceIds || []).length}`;
    document.getElementById("admStatUsers").innerText = (db.users || []).filter(u => u.status !== "deleted").length;
    document.getElementById("admStatVisitorsCount").innerText = `زوار: ${(db.guestSessions || []).length}`;

    // الطلبات الواردة
    const reqContainer = document.getElementById("pendingListContainer");
    if (!hasPerm("req_view")) {
        reqContainer.innerHTML = `<div class="glass-panel p-6 rounded-2xl text-center text-xs opacity-65">ليس لديك صلاحية مشاهدة الطلبات الواردة.</div>`;
    } else {
        let reqCards = [];
        if (currentReqSubTab === "rejected") {
            const rejected = db.listings.filter(x => x.status === "rejected");
            rejected.forEach(item => {
                const imgs = Array.isArray(item.images) && item.images.length ? item.images : (item.image ? [item.image] : []);
                reqCards.push(`
                    <div class="glass-panel p-4 rounded-2xl border border-rose-500/30 space-y-3 text-xs">
                        <div class="flex flex-wrap gap-2 items-center">
                            <span class="spec-chip text-rose-500 font-black">مرفوض</span>
                            <span class="spec-chip font-en">${item.code || "-"}</span>
                            <span class="spec-chip">${item.category === "cars" ? "سيارات" : "عقارات"}</span>
                            <span class="spec-chip">${item.govName || "-"}</span>
                        </div>
                        <div class="font-black text-sm">${escapeHtml(item.title || "عرض بدون عنوان")} — $${Number(item.price || 0).toLocaleString()}</div>
                        <div>المالك: ${escapeHtml(item.ownerName || "-")} • الهاتف: ${escapeHtml(item.ownerPhone || "-")} • الحساب: ${escapeHtml(item.createdBy || "-")}</div>
                        <div class="whitespace-pre-wrap">${escapeHtml(item.desc || "لا توجد تفاصيل إضافية")}</div>
                        <div class="flex flex-wrap gap-2">${imgs.map((src,i)=>`<img src="${src}" onclick="openImageLightbox('${src}')" class="w-20 h-20 object-cover rounded-xl cursor-zoom-in" alt="صورة ${i+1}">`).join("")}</div>
                        <div class="flex flex-wrap gap-2">
                            <button onclick="openindexListingFullDetails(${item.id})" class="nav-pill px-3 py-2 rounded-xl font-bold">عرض كل التفاصيل</button>
                            <button onclick="openRejectedListingDetails(${item.id})" class="nav-pill px-3 py-2 rounded-xl font-bold">كامل التفاصيل والتعديل</button>
                            <button onclick="restoreRejectedListing(${item.id})" class="bg-emerald-600 text-white px-3 py-2 rounded-xl font-bold">إرجاع العرض للطلبات</button>
                            ${hasPerm("act_delete") ? `<button onclick="deleteItem('listings', ${item.id})" class="bg-rose-600 text-white px-3 py-2 rounded-xl font-bold">حذف نهائي</button>` : ""}
                        </div>
                    </div>`);
            });
        }
        if (currentReqSubTab === "all" || currentReqSubTab === "ads") {
            pendingAds.forEach(o => {
                reqCards.push(`
                    <div class="glass-panel p-4 rounded-2xl border border-[#c94717]/30 flex flex-col md:flex-row justify-between gap-4">
                        <div class="flex gap-3.5">
                            <img src="${o.image}" onclick="openImageLightbox('${o.image}')" class="w-20 h-20 rounded-xl object-cover shrink-0 cursor-zoom-in">
                            <div class="text-xs space-y-1">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <span class="brand-accent-bg px-2.5 py-0.5 rounded-full text-[10px] font-black">طلب إعلان</span>
                                    <span class="font-en font-black text-[#c94717]">${o.durationHours} ساعة • $${Number(o.price).toLocaleString()}</span>
                                    <span class="spec-chip">تكرار: ${o.repeatCount || 0}</span>
                                </div>
                                <div class="font-extrabold text-sm">${o.title}</div>
                                <div class="opacity-80">${o.desc}</div>
                                <div class="opacity-70">المعلن: <strong>${o.contactName}</strong> (${o.contactPhone}) • الدفع: <strong>${o.paymentMethod}</strong></div>
                            </div>
                        </div>
                        <div class="flex md:flex-col justify-end gap-2 shrink-0">
                            ${hasPerm("promo_manage") ? `<button onclick="approvePromoOrder(${o.id})" class="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">اعتماد ونشر</button>` : ""}
                            ${hasPerm("promo_manage") ? `<button onclick="rejectPromoOrder(${o.id})" class="bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">رفض</button>` : ""}
                        </div>
                    </div>
                `);
            });
        }

        if (currentReqSubTab !== "rejected") pendingListings.forEach(item => {
            const matchCat = currentReqSubTab === "all" ||
                (currentReqSubTab === "fee" && item.publishMode === "fee") ||
                (currentReqSubTab === item.category && item.publishMode !== "fee");
            if (!matchCat) return;
            const imgs = Array.isArray(item.images) && item.images.length ? item.images : [item.image];

            reqCards.push(`
                <div class="glass-panel p-4 rounded-2xl flex flex-col md:flex-row justify-between gap-4">
                    <div class="flex gap-3.5">
                        <img src="${imgs[0]}" onclick="openImageLightbox('${imgs[0]}')" class="w-20 h-20 rounded-xl object-cover shrink-0 cursor-zoom-in">
                        <div class="text-xs space-y-1">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="spec-chip font-en font-black text-[#c94717]">${item.code}</span>
                                <span class="spec-chip">${item.category === "cars" ? "سيارات" : "عقارات"}</span>
                                ${item.govName ? `<span class="spec-chip">${item.govName}</span>` : ""}
                                ${item.mileageText ? `<span class="spec-chip font-en">${item.mileageText}</span>` : ""}
                                <span class="spec-chip ${item.publishMode === 'fee' ? 'text-[#c94717] font-black' : ''}">
                                    ${item.publishMode === "fee" ? `أجور نشر (${item.feeDays || 1} يوم - $${item.feePrice || 0})` : "عمولة"}
                                </span>
                            </div>
                            <div class="font-extrabold text-sm">${item.title} — <span class="font-en text-[#c94717]">$${Number(item.price).toLocaleString()}</span></div>
                            <div class="opacity-75">المالك: ${item.ownerName} (${item.ownerPhone}) • بواسطة: ${item.createdBy}</div>
                            ${item.desc ? `<div class="opacity-80">${item.desc}</div>` : ""}
                        </div>
                    </div>
                    <div class="flex md:flex-col justify-end gap-2 shrink-0">
                        <button onclick="openindexListingFullDetails(${item.id})" class="nav-pill px-3 py-2 rounded-xl text-xs font-bold">كامل التفاصيل</button>
                        ${hasPerm("req_approve") ? `<button onclick="approveItem('listings', ${item.id})" class="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">موافقة ونشر</button>` : ""}
                        ${hasPerm("req_reject") ? `<button onclick="rejectItem('listings', ${item.id})" class="bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">رفض</button>` : ""}
                    </div>
                </div>
            `);
        });

        if (currentReqSubTab !== "rejected" && (currentReqSubTab === "all" || currentReqSubTab === "services")) {
            pendingServices.forEach(s => {
                reqCards.push(`
                    <div class="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row justify-between gap-3 text-xs">
                        <div>
                            <span class="spec-chip text-[#c94717]">طلب مهنة • ${s.job}</span>
                            ${s.govName ? `<span class="spec-chip">${s.govName}</span>` : ""}
                            <div class="font-extrabold text-sm mt-1">${s.name} — ${s.city} (${s.phone})</div>
                            ${s.details ? `<div class="opacity-75 mt-1">${s.details}</div>` : ""}
                        </div>
                        <div class="flex gap-2 shrink-0">
                            ${hasPerm("req_approve") ? `<button onclick="approveItem('services', ${s.id})" class="bg-emerald-600 text-white px-4 py-2 rounded-xl font-extrabold">اعتماد</button>` : ""}
                            ${hasPerm("req_reject") ? `<button onclick="rejectItem('services', ${s.id})" class="bg-rose-600 text-white px-4 py-2 rounded-xl font-extrabold">رفض</button>` : ""}
                        </div>
                    </div>
                `);
            });
        }

        if (currentReqSubTab !== "rejected" && (currentReqSubTab === "all" || currentReqSubTab === "tips")) {
            pendingTips.forEach(t => {
                reqCards.push(`
                    <div class="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row justify-between gap-3 text-xs">
                        <div>
                            <span class="spec-chip text-[#c94717]">طلب نصيحة</span>
                            <div class="font-extrabold text-sm mt-1">${t.title}</div>
                            <div class="opacity-75 mt-1">${t.body}</div>
                        </div>
                        <div class="flex gap-2 shrink-0">
                            ${hasPerm("req_approve") ? `<button onclick="approveItem('tips', ${t.id})" class="bg-emerald-600 text-white px-4 py-2 rounded-xl font-extrabold">اعتماد</button>` : ""}
                            ${hasPerm("req_reject") ? `<button onclick="rejectItem('tips', ${t.id})" class="bg-rose-600 text-white px-4 py-2 rounded-xl font-extrabold">رفض</button>` : ""}
                        </div>
                    </div>
                `);
            });
        }

        reqContainer.innerHTML = reqCards.length
            ? reqCards.join("")
            : `<div class="glass-panel p-8 rounded-2xl text-center text-xs opacity-60 font-bold">لا توجد طلبات واردة في هذا القسم حالياً.</div>`;
    }

    // العروض والمثبتة مع تعديل مدمج داخل البطاقة نفسها
    const actContainer = document.getElementById("activeListContainer");
    const codeSearch = (document.getElementById("indexListingCodeSearch")?.value || "").trim().toLowerCase();

    if (!hasPerm("act_view")) {
        actContainer.innerHTML = `<div class="glass-panel p-6 rounded-2xl text-center text-xs opacity-65">ليس لديك صلاحية مشاهدة العروض المنشورة.</div>`;
    } else {
        let filteredListings = activeListings.filter(item => {
            if (codeSearch) {
                const matchesCode = (item.code || "").toLowerCase().includes(codeSearch);
                const matchesTitle = (item.title || "").toLowerCase().includes(codeSearch);
                if (!matchesCode && !matchesTitle) return false;
            }
            if (currentActiveSubTab === "cars") return item.category === "cars" && !item.hiddenFromUsers;
            if (currentActiveSubTab === "realestate") return item.category === "realestate" && !item.hiddenFromUsers;
            if (currentActiveSubTab === "laqta") return Boolean(item.isUrgent);
            if (currentActiveSubTab === "sold") return item.status === "sold";
            if (currentActiveSubTab === "hidden") return Boolean(item.hiddenFromUsers);
            if (currentActiveSubTab === "fee") return item.publishMode === "fee" || item.status === "expired";
            if (currentActiveSubTab === "index_added") return Boolean(item.addedByindex);
            if (currentActiveSubTab === "services" || currentActiveSubTab === "services_cars" || currentActiveSubTab === "services_realestate" || currentActiveSubTab === "tips") return false;
            return true;
        });

        const listingRows = filteredListings.map(item => {
            const isSold = item.status === "sold";
            const isHidden = Boolean(item.hiddenFromUsers);
            const collapseId = `act_collapse_${item.id}`;
            const inlineEditId = `act_inline_edit_${item.id}`;

            return `
                <div class="glass-panel rounded-2xl border border-white/10 overflow-hidden text-xs">
                    <div onclick="toggleindexCollapse('${collapseId}')" class="p-3.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-white/5 transition">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <span class="brand-accent-bg px-2.5 py-0.5 rounded-full font-en font-black text-[10px] shrink-0">${item.code}</span>
                            <span class="font-black text-sm truncate">${item.title}</span>
                            <span class="font-en font-black text-[#c94717] shrink-0">$${Number(item.price).toLocaleString()}</span>
                            ${item.isUrgent ? `<span class="spec-chip text-[#c94717] font-black shrink-0">لقطة ★</span>` : ""}
                            ${item.publishMode === "fee" ? `<span class="spec-chip text-[#c94717] shrink-0">أجور نشر</span>` : ""}
                            ${item.publishMode === "fee" && item.feeExpiresAt ? `<span class="spec-chip ${item.feePaused ? 'text-amber-500' : 'text-emerald-500'} shrink-0">${item.feePaused ? 'موقوف مؤقتاً' : 'متبقي: ' + formatListingRemaining(item)}</span>` : ""}
                            ${isSold ? `<span class="spec-chip text-emerald-500 font-black shrink-0">مباع ✓</span>` : ""}
                            ${isHidden ? `<span class="spec-chip text-amber-500 font-black shrink-0">مخفي</span>` : ""}
                        </div>
                        <i class="fa-solid fa-chevron-down opacity-65 text-xs shrink-0"></i>
                    </div>

                    <div id="${collapseId}" class="hidden px-4 pb-4 pt-2 border-t border-white/10 space-y-3">
                        <div class="flex flex-col sm:flex-row justify-between gap-3">
                            <div class="flex gap-3">
                                <div class="flex flex-wrap gap-1.5 max-w-56">${(Array.isArray(item.images) && item.images.length ? item.images : [item.image]).filter(Boolean).map((src,idx)=>`<img src="${src}" onclick="openImageLightbox('${src}')" class="w-14 h-14 rounded-xl object-cover shrink-0 cursor-zoom-in" title="الصورة ${idx+1}">`).join("")}</div>
                                <div class="space-y-1">
                                    <div class="opacity-75">القسم: <strong>${item.category === "cars" ? "سيارات" : "عقارات"}</strong> • المحافظة: <strong>${item.govName || "-"}</strong> ${item.mileageText ? `• العداد: <strong class="font-en">${item.mileageText}</strong>` : ""}</div>
                                    <div class="opacity-75">المالك: ${item.ownerName || "-"} (${item.ownerPhone || "-"}) • أضيف بواسطة: ${item.createdBy || "مستخدم"}</div>
                                    ${item.desc ? `<div class="opacity-85">${item.desc}</div>` : ""}
                                </div>
                            </div>

                            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                                ${item.publishMode === "fee" ? `<button type="button" onclick="toggleListingFeePause(${item.id})" class="nav-pill px-3 py-1.5 rounded-xl font-bold">${item.feePaused ? 'استئناف المدة' : 'إيقاف المدة'}</button><button type="button" onclick="extendListingFee(${item.id})" class="nav-pill px-3 py-1.5 rounded-xl font-bold">تمديد المدة</button>` : ""}
                                ${hasPerm("act_edit") ? `<button type="button" onclick="toggleindexCollapse('${inlineEditId}')" class="nav-pill px-3 py-1.5 rounded-xl font-bold">تعديل</button>` : ""}
                                ${hasPerm("act_laqta") ? `<button type="button" onclick="toggleUrgent(${item.id})" class="nav-pill px-3 py-1.5 rounded-xl font-bold ${item.isUrgent ? 'active' : ''}">${item.isUrgent ? 'إلغاء لقطة' : 'لقطة'}</button>` : ""}
                                ${hasPerm("act_sold") ? `<button type="button" onclick="toggleSoldStatus(${item.id})" class="px-3 py-1.5 rounded-xl font-bold ${isSold ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-600/20 text-emerald-400'}">${isSold ? 'إلغاء مباع' : 'تحديد مباع'}</button>` : ""}
                                ${hasPerm("act_hide") ? `<button type="button" onclick="toggleHideListing(${item.id})" class="nav-pill px-3 py-1.5 rounded-xl font-bold">${isHidden ? 'إظهار' : 'إخفاء'}</button>` : ""}
                                ${hasPerm("act_delete") ? `<button type="button" onclick="deleteItem('listings', ${item.id})" class="bg-rose-600 text-white px-3 py-1.5 rounded-xl font-bold">حذف</button>` : ""}
                            </div>
                        </div>

                        <!-- تعديل مدمج داخل البطاقة -->
                        <div id="${inlineEditId}" class="hidden p-3 rounded-2xl glass-panel-strong border border-[#c94717]/30 space-y-2.5">
                            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <div>
                                    <label class="block text-[10px] font-bold mb-1">العنوان</label>
                                    <input type="text" id="ed_title_${item.id}" value="${escapeAttr(item.title)}" class="glass-input w-full text-xs py-1.5">
                                </div>
                                <div>
                                    <label class="block text-[10px] font-bold mb-1">السعر ($)</label>
                                    <input type="number" id="ed_price_${item.id}" value="${item.price}" class="glass-input w-full font-en text-xs py-1.5">
                                </div>
                                <div>
                                    <label class="block text-[10px] font-bold mb-1">نظام النشر</label>
                                    <select id="ed_mode_${item.id}" class="glass-input w-full text-xs py-1.5">
                                        <option value="commission" ${item.publishMode !== "fee" ? "selected" : ""}>عمولة</option>
                                        <option value="fee" ${item.publishMode === "fee" ? "selected" : ""}>أجور نشر</option>
                                    </select>
                                </div>
                            </div>
                            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <select id="ed_gov_${item.id}" class="glass-input text-xs">
                                    ${(db.settings.governorates || []).map(g => `<option value="${escapeAttr(g.id)}" ${String(g.id) === String(item.govId) ? "selected" : ""}>${escapeHtml(g.name)}</option>`).join("")}
                                </select>
                                <select id="ed_category_${item.id}" class="glass-input text-xs">
                                    <option value="cars" ${item.category === "cars" ? "selected" : ""}>سيارات</option>
                                    <option value="realestate" ${item.category === "realestate" ? "selected" : ""}>عقارات</option>
                                </select>
                                <input id="ed_owner_${item.id}" value="${escapeAttr(item.ownerName || "")}" class="glass-input text-xs" placeholder="اسم المالك">
                                <input id="ed_phone_${item.id}" value="${escapeAttr(item.ownerPhone || "")}" class="glass-input text-xs" placeholder="هاتف المالك">
                                <input id="ed_mileage_${item.id}" value="${escapeAttr(item.mileageText || "")}" class="glass-input text-xs" placeholder="عداد السيارة">
                                <input id="ed_code_${item.id}" value="${escapeAttr(item.code || "")}" class="glass-input text-xs font-en" placeholder="كود العرض">
                                <input id="ed_feehours_${item.id}" type="number" min="1" value="${Number(item.feeHours || (item.feeDays || 1) * 24)}" class="glass-input text-xs" placeholder="مدة النشر بالساعات">
                                <select id="ed_status_${item.id}" class="glass-input text-xs">
                                    <option value="approved" ${item.status === "approved" ? "selected" : ""}>منشور</option>
                                    <option value="sold" ${item.status === "sold" ? "selected" : ""}>مباع</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-[10px] font-bold mb-1">التفاصيل</label>
                                <textarea id="ed_desc_${item.id}" rows="3" class="glass-input w-full text-xs">${escapeHtml(item.desc || "")}</textarea>
                            </div>
                            
                            
                            <button type="button" onclick="saveInlineListingEdit(${item.id})" class="brand-accent-bg px-4 py-1.5 rounded-xl text-xs font-extrabold">حفظ جميع التعديلات</button>
                        </div>
                    </div>
                </div>
            `;
        });

        let extraRows = [];
        if (["services", "services_cars", "services_realestate", "index_added"].includes(currentActiveSubTab)) {
            const listSrv = currentActiveSubTab === "index_added"
                ? activeServices.filter(s => s.addedByindex)
                : activeServices.filter(s => currentActiveSubTab === "services" || (s.category || "cars") === (currentActiveSubTab === "services_realestate" ? "realestate" : "cars"));
            extraRows = extraRows.concat(listSrv.map(s => `
                <div class="glass-panel p-3.5 rounded-2xl space-y-2 text-xs">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="spec-chip text-[#c94717]">${s.category === "realestate" ? "مهن العقارات" : "مهن السيارات"} • ${escapeHtml(s.job || "")}</span>
                            <span class="font-black text-sm mr-1">${escapeHtml(s.name || "")}</span>
                            <div class="opacity-70 mt-1">${escapeHtml(s.govName || "")} ${escapeHtml(s.city || "")} • ${escapeHtml(s.phone || "")}</div>
                        </div>
                        <div class="flex gap-1.5">
                            ${hasPerm("act_edit") ? `<button onclick="toggleindexCollapse('srv_edit_${s.id}')" class="nav-pill px-3 py-1.5 rounded-xl font-bold">تعديل كل التفاصيل</button>` : ""}
                            ${hasPerm("act_delete") ? `<button onclick="deleteItem('services', ${s.id})" class="bg-rose-600 text-white px-3 py-1.5 rounded-xl font-bold">حذف</button>` : ""}
                        </div>
                    </div>
                    <div>${escapeHtml(s.details || "لا توجد تفاصيل")}</div>
                    <div id="srv_edit_${s.id}" class="hidden grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-white/10 pt-3">
                        <select id="srv_cat_${s.id}" class="glass-input"><option value="cars" ${s.category !== "realestate" ? "selected" : ""}>مهن السيارات</option><option value="realestate" ${s.category === "realestate" ? "selected" : ""}>مهن العقارات</option></select>
                        <input id="srv_parent_${s.id}" class="glass-input" value="${escapeAttr(s.parentCategory || "")}" placeholder="الفئة">
                        <input id="srv_child_${s.id}" class="glass-input" value="${escapeAttr(s.childCategory || "")}" placeholder="الفرع">
                        <input id="srv_spec_${s.id}" class="glass-input" value="${escapeAttr(s.subSpecialty || "")}" placeholder="التخصص">
                        <input id="srv_name_${s.id}" class="glass-input" value="${escapeAttr(s.name || "")}" placeholder="اسم المهنة/الورشة">
                        <input id="srv_gov_${s.id}" class="glass-input" value="${escapeAttr(s.govName || "")}" placeholder="المحافظة">
                        <input id="srv_city_${s.id}" class="glass-input" value="${escapeAttr(s.city || "")}" placeholder="العنوان">
                        <input id="srv_phone_${s.id}" class="glass-input" value="${escapeAttr(s.phone || "")}" placeholder="رقم التواصل">
                        <textarea id="srv_details_${s.id}" class="glass-input sm:col-span-2" rows="3" placeholder="كل تفاصيل المهنة">${escapeHtml(s.details || "")}</textarea>
                        <button onclick="saveServiceindexEdit(${s.id})" class="brand-accent-bg px-4 py-2 rounded-xl font-black sm:col-span-2">حفظ كل التعديلات</button>
                    </div>
                </div>
            `));
        }
        if (currentActiveSubTab === "tips" || currentActiveSubTab === "index_added") {
            const listTips = currentActiveSubTab === "index_added" ? [] : activeTips;
            extraRows = extraRows.concat(listTips.map(t => `
                <div class="glass-panel p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                        <span class="spec-chip text-[#c94717]">نصيحة</span>
                        <span class="font-black text-sm mr-1">${t.title}</span>
                    </div>
                    ${hasPerm("act_delete") ? `<button onclick="deleteItem('tips', ${t.id})" class="bg-rose-600 text-white px-3 py-1 rounded-xl font-bold">حذف</button>` : ""}
                </div>
            `));
        }

        const combined = [...listingRows, ...extraRows];
        actContainer.innerHTML = combined.length
            ? combined.join("")
            : `<div class="glass-panel p-8 rounded-2xl text-center text-xs opacity-60 font-bold">لا توجد عروض مطابقة لهذا التبويب.</div>`;
    }

    renderUsersAndGuestsPanels();
    renderSupervisorsManager();
    renderCmsindexFields();
    renderAuditLogs();
}

function toggleindexCollapse(id) {
    document.getElementById(id)?.classList.toggle("hidden");
}

function saveInlineListingEdit(id) {
    if (!hasPerm("act_edit")) return alert("ليس لديك صلاحية تعديل العروض.");
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;

    item.title = document.getElementById(`ed_title_${id}`).value.trim() || item.title;
    item.price = Number(document.getElementById(`ed_price_${id}`).value || item.price);
    item.publishMode = document.getElementById(`ed_mode_${id}`).value;
    item.desc = document.getElementById(`ed_desc_${id}`).value.trim();
    const newGovId = document.getElementById(`ed_gov_${id}`)?.value || item.govId;
    item.govId = newGovId;
    item.govName = (db.settings.governorates || []).find(g => String(g.id) === String(newGovId))?.name || "";
    item.category = document.getElementById(`ed_category_${id}`)?.value || item.category;
    item.ownerName = document.getElementById(`ed_owner_${id}`)?.value.trim() || "";
    item.ownerPhone = document.getElementById(`ed_phone_${id}`)?.value.trim() || "";
    item.mileageText = document.getElementById(`ed_mileage_${id}`)?.value.trim() || "";
    item.code = document.getElementById(`ed_code_${id}`)?.value.trim() || item.code;
    const changedFeeHours = Number(document.getElementById(`ed_feehours_${id}`)?.value || item.feeHours || 24);
    if (item.publishMode === "fee" && changedFeeHours > 0) {
        item.feeHours = changedFeeHours;
        item.feeDays = changedFeeHours / 24;
        if (item.feePaused) item.feeRemainingMs = changedFeeHours * 3600000;
        else if (item.feeExpiresAt) item.feeExpiresAt = Date.now() + changedFeeHours * 3600000;
    }
    item.status = document.getElementById(`ed_status_${id}`)?.value || item.status;
    try {
        item.customFields = JSON.parse(document.getElementById(`ed_custom_${id}`)?.value || "{}");
        const imgs = (document.getElementById(`ed_images_${id}`)?.value || "").split(/\\r?\\n/).map(x => x.trim()).filter(Boolean);
        if (imgs.length) { item.images = imgs; item.image = imgs[0]; }
    } catch (err) {
        return alert("صيغة الحقول الإضافية JSON غير صحيحة. صححها قبل الحفظ.");
    }

    addAuditLog(db, loggedindex.username, "تعديل عرض منشط", `${item.title} (${item.code})`);
    saveDB(db);
    renderindexDashboard();
}

function appendListingImagesFromInput(input, id) {
    const files = Array.from(input.files || []);
    const target = document.getElementById(`ed_images_${id}`);
    if (!target || !files.length) return;
    const readers = files.map(file => new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
    }));
    Promise.all(readers).then(urls => {
        const existing = target.value.split(/\\r?\\n/).map(x => x.trim()).filter(Boolean);
        target.value = [...existing, ...urls.filter(Boolean)].join("\\n");
        input.value = "";
    });
}

function saveServiceindexEdit(id) {
    if (!hasPerm("act_edit")) return alert("ليس لديك صلاحية تعديل المهن.");
    const db = getDB();
    const s = db.services.find(x => Number(x.id) === Number(id));
    if (!s) return;
    s.category = document.getElementById(`srv_cat_${id}`).value;
    s.parentCategory = document.getElementById(`srv_parent_${id}`).value.trim();
    s.childCategory = document.getElementById(`srv_child_${id}`)?.value.trim() || "";
    s.subSpecialty = document.getElementById(`srv_spec_${id}`).value.trim();
    s.job = [s.parentCategory, s.childCategory, s.subSpecialty].filter(Boolean).join(" / ") || s.name;
    s.name = document.getElementById(`srv_name_${id}`).value.trim();
    s.govName = document.getElementById(`srv_gov_${id}`).value.trim();
    s.city = document.getElementById(`srv_city_${id}`).value.trim();
    s.phone = document.getElementById(`srv_phone_${id}`).value.trim();
    s.details = document.getElementById(`srv_details_${id}`).value.trim();
    addAuditLog(db, loggedindex.username, "تعديل كامل تفاصيل مهنة", s.name);
    saveDB(db); renderindexDashboard();
}

function restoreRejectedListing(id) {
    if (!hasPerm("req_approve")) return alert("ليس لديك صلاحية إرجاع العرض.");
    const db = getDB(), item = db.listings.find(x => Number(x.id) === Number(id));
    if (!item) return;
    item.status = "pending";
    addAuditLog(db, loggedindex.username, "إرجاع عرض مرفوض إلى الطلبات", item.title || item.code);
    pushindexNotification(db, `تم إرجاع العرض (${item.title || item.code}) إلى الطلبات الواردة.`, "requests", "all");
    saveDB(db); currentReqSubTab = "all"; renderindexDashboard();
}

function openindexListingFullDetails(id) {
    const db = getDB(), item = db.listings.find(x => Number(x.id) === Number(id));
    if (!item) return;
    let modal = document.getElementById("indexListingFullDetailsModal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "indexListingFullDetailsModal";
        modal.className = "fixed inset-0 z-[150] bg-black/75 backdrop-blur-md p-3 sm:p-6 overflow-y-auto";
        modal.innerHTML = `<div class="max-w-4xl mx-auto glass-panel-strong rounded-3xl p-4 sm:p-6 space-y-4"><div class="flex justify-between items-center"><h3 class="font-black text-lg">كامل تفاصيل العرض</h3><button onclick="document.getElementById('indexListingFullDetailsModal').remove()" class="nav-pill rounded-full w-9 h-9">✕</button></div><div id="indexListingFullDetailsBody"></div></div>`;
        document.body.appendChild(modal);
    }
    const imgs = (Array.isArray(item.images) && item.images.length ? item.images : [item.image]).filter(Boolean);
    const fields = [
        ["الكود", item.code], ["القسم", item.category], ["المحافظة", item.govName],
        ["العنوان", item.title], ["السعر", item.price], ["المالك", item.ownerName],
        ["رقم الهاتف", item.ownerPhone], ["الحساب", item.createdBy], ["تاريخ الإضافة", item.createdAt],
        ["عداد السيارة", item.mileageText], ["نظام النشر", item.publishMode],
        ["مدة النشر", item.feeHours ? `${item.feeHours} ساعة` : `${item.feeDays || 0} يوم`],
        ["حالة العرض", item.status], ["تاريخ الموافقة", item.approvedAt],
        ["الوصف", item.desc], ["الحقول والمواصفات", JSON.stringify(item.customFields || {}, null, 2)]
    ];
    document.getElementById("indexListingFullDetailsBody").innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${fields.map(([k,v])=>`<div class="glass-panel rounded-xl p-3"><div class="text-[10px] opacity-60 mb-1">${escapeHtml(k)}</div><div class="font-bold whitespace-pre-wrap break-words">${escapeHtml(v ?? "-")}</div></div>`).join("")}</div>
        <div class="space-y-2"><div class="font-black text-[#c94717]">جميع الصور (${imgs.length})</div><div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${imgs.map((src,i)=>`<div class="space-y-1"><img src="${src}" onclick="openImageLightbox('${src}')" class="w-full aspect-square object-cover rounded-xl cursor-zoom-in"><div class="text-[10px] opacity-60">الصورة ${i+1}</div></div>`).join("")}</div></div>
        <div class="flex flex-wrap gap-2">${item.status === "rejected" ? `<button onclick="document.getElementById('indexListingFullDetailsModal').remove(); restoreRejectedListing(${item.id})" class="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold">إرجاع للطلبات</button>` : ""}<button onclick="document.getElementById('indexListingFullDetailsModal').remove()" class="nav-pill px-4 py-2 rounded-xl text-xs font-bold">إغلاق التفاصيل</button></div>`;
    modal.classList.remove("hidden");
}

function openRejectedListingDetails(id) {
    const db = getDB(), item = db.listings.find(x => Number(x.id) === Number(id));
    if (!item) return;
    const details = [
        `العنوان: ${item.title || "-"}`, `الكود: ${item.code || "-"}`,
        `القسم: ${item.category || "-"}`, `المحافظة: ${item.govName || "-"}`,
        `السعر: ${item.price || "-"}`, `المالك: ${item.ownerName || "-"}`,
        `الهاتف: ${item.ownerPhone || "-"}`, `الحساب: ${item.createdBy || "-"}`,
        `طريقة النشر: ${item.publishMode || "-"}`, `العداد: ${item.mileageText || "-"}`,
        `التفاصيل: ${item.desc || "-"}`, `الحقول الإضافية: ${JSON.stringify(item.customFields || {})}`,
        `الصور: ${(item.images || [item.image]).filter(Boolean).length}`
    ].join("\\n");
    alert(details + "\\n\\nيمكن فتح العرض وإدارته بعد إرجاعه للطلبات أو من قسم العروض بعد إعادة اعتماده.");
}

function approveItem(collection, id) {
    if (!hasPerm("req_approve")) return alert("ليس لديك صلاحية الموافقة على الطلبات.");
    const db = getDB();
    const item = db[collection].find(x => x.id === id);
    if (!item) return;
    item.status = "approved";
    item.approvedBy = loggedindex.username;
    item.approvedAt = nowStamp();
    if (collection === "listings" && item.publishMode === "fee" && !item.feeExpiresAt) {
        const duration = Number(item.feeHours || (item.feeDays || 1) * 24);
        item.feeStartedAt = new Date().toISOString();
        item.feeExpiresAt = Date.now() + duration * 3600000;
    }

    if (collection === "listings") {
        pushUserNotification(db, "*", `تم نشر عرض جديد (${item.title}) بكود (${item.code}) في قسم ${item.category === "cars" ? "السيارات" : "العقارات"}.`, item.category);
        if (item.createdBy) pushUserNotification(db, item.createdBy, `تمت الموافقة على عرضك (${item.title}) بكود (${item.code}) ونشره.`, item.category);
    } else if (collection === "services") {
        pushUserNotification(db, "*", `تمت إضافة مهنة جديدة (${item.name}) في دليل المهن.`, "services");
        if (item.createdBy) pushUserNotification(db, item.createdBy, `تم اعتماد مهنتك (${item.name}) ونشرها في الدليل.`, "services");
    } else if (collection === "tips") {
        pushUserNotification(db, "*", `تم نشر نصيحة جديدة: ${item.title}`, "tips");
        if (item.createdBy) pushUserNotification(db, item.createdBy, `تمت الموافقة على نصيحتك (${item.title}) ونشرها.`, "tips");
    }

    addAuditLog(db, loggedindex.username, `اعتماد ونشر (${collection})`, item.title || item.name || String(id));
    saveDB(db);
    renderindexDashboard();
}

function rejectItem(collection, id) {
    if (!hasPerm("req_reject")) return alert("ليس لديك صلاحية رفض الطلبات.");
    const db = getDB();
    const item = db[collection].find(x => x.id === id);
    if (item) {
        item.status = "rejected";
        if (item.createdBy) {
            pushUserNotification(db, item.createdBy, `نعتذر، لم يتم قبول طلبك (${item.title || item.name || "طلب"}).`, "cars");
        }
    }
    addAuditLog(db, loggedindex.username, `رفض طلب (${collection})`, item?.title || item?.name || String(id));
    saveDB(db);
    renderindexDashboard();
}

function toggleUrgent(id) {
    if (!hasPerm("act_laqta")) return alert("ليس لديك صلاحية تثبيت أو إلغاء لقطة.");
    const db = getDB();
    const item = db.listings.find(x => x.id === id);
    if (item) {
        item.isUrgent = !item.isUrgent;
        addAuditLog(db, loggedindex.username, item.isUrgent ? "تثبيت كعرض لقطة" : "إلغاء عرض لقطة", `${item.title} (${item.code})`);
        saveDB(db);
        renderindexDashboard();
    }
}

function toggleSoldStatus(id) {
    if (!hasPerm("act_sold")) return alert("ليس لديك صلاحية تحديد أو إلغاء مباع.");
    const db = getDB();
    const item = db.listings.find(x => x.id === id);
    if (!item) return;
    item.status = item.status === "sold" ? "approved" : "sold";
    addAuditLog(db, loggedindex.username, item.status === "sold" ? "تحديد العرض كمباع" : "إلغاء حالة مباع", `${item.title} (${item.code})`);
    saveDB(db);
    renderindexDashboard();
}

function toggleHideListing(id) {
    if (!hasPerm("act_hide")) return alert("ليس لديك صلاحية إخفاء أو إظهار العروض.");
    const db = getDB();
    const item = db.listings.find(x => x.id === id);
    if (!item) return;
    item.hiddenFromUsers = !item.hiddenFromUsers;
    addAuditLog(db, loggedindex.username, item.hiddenFromUsers ? "إخفاء العرض عن المستخدمين" : "إظهار العرض للمستخدمين", `${item.title} (${item.code})`);
    saveDB(db);
    renderindexDashboard();
}

function deleteItem(collection, id) {
    if (!hasPerm("act_delete")) return alert("ليس لديك صلاحية حذف العروض.");
    if (!confirm("هل أنت متأكد من الحذف النهائي؟")) return;
    const db = getDB();
    const target = db[collection].find(x => x.id === id);
    db[collection] = db[collection].filter(x => x.id !== id);
    addAuditLog(db, loggedindex.username, `حذف نهائي (${collection})`, target?.title || target?.name || String(id));
    saveDB(db);
    renderindexDashboard();
}

// ==========================================
// 19. الزوار والحسابات (تعديل مدمج للاسم وكلمة السر والبيانات)
// ==========================================
function renderUsersAndGuestsPanels() {
    const db = getDB();
    const activePanel = document.getElementById("usersActivePanel");
    const deletedPanel = document.getElementById("usersDeletedPanel");
    const guestsPanel = document.getElementById("usersGuestsPanel");
    if (!activePanel || !deletedPanel || !guestsPanel) return;

    if (!hasPerm("users_view")) {
        activePanel.innerHTML = `<div class="glass-panel p-6 rounded-2xl text-center text-xs opacity-65">ليس لديك صلاحية مشاهدة الحسابات.</div>`;
        return;
    }

    const activeOrSuspendedUsers = (db.users || []).filter(u => u.status !== "deleted");
    activePanel.innerHTML = activeOrSuspendedUsers.length
        ? activeOrSuspendedUsers.map(u => {
            const isSuspended = u.status === "suspended";
            const editBoxId = `usr_inline_edit_${u.id}`;
            return `
                <div class="glass-panel p-4 rounded-2xl border ${isSuspended ? 'border-amber-500/40' : 'border-white/10'} space-y-2.5 text-xs">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-black text-sm">${u.firstName} ${u.lastName}</span>
                                <span class="spec-chip font-en">@${u.username}</span>
                                <span class="spec-chip ${isSuspended ? 'text-amber-500 font-black' : 'text-emerald-500'}">${isSuspended ? "موقوف" : "نشط"}</span>
                            </div>
                            <div class="opacity-75 font-en mt-1">هاتف: ${u.phone} • العنوان: ${u.address} • كلمة السر: ${u.pass}</div>
                        </div>
                        ${hasPerm("users_manage") ? `
                            <div class="flex flex-wrap gap-1.5">
                                <button type="button" onclick="toggleindexCollapse('${editBoxId}')" class="nav-pill px-3 py-1.5 rounded-xl font-bold">تعديل</button>
                                <button type="button" onclick="toggleUserActivity(${u.id})" class="nav-pill px-3 py-1.5 rounded-xl font-bold">نشاط الحساب</button>
                                <button type="button" onclick="toggleSuspendUser(${u.id})" class="px-3 py-1.5 rounded-xl font-bold ${isSuspended ? 'bg-emerald-600 text-white' : 'bg-amber-500/20 text-amber-400'}">${isSuspended ? 'إلغاء الإيقاف' : 'إيقاف'}</button>
                                <button type="button" onclick="softDeleteUser(${u.id})" class="bg-rose-600 text-white px-3 py-1.5 rounded-xl font-bold">حذف</button>
                            </div>
                        ` : ""}
                    </div>

                    <div id="${editBoxId}" class="hidden pt-2.5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                        <input type="text" id="ued_name_${u.id}" value="${escapeAttr(u.firstName + ' ' + u.lastName)}" placeholder="الاسم الكامل" class="glass-input text-xs py-1.5">
                        <input type="text" id="ued_pass_${u.id}" value="${escapeAttr(u.pass)}" placeholder="كلمة السر" class="glass-input font-en text-xs py-1.5">
                        <input type="text" id="ued_phone_${u.id}" value="${escapeAttr(u.phone)}" placeholder="الهاتف" class="glass-input font-en text-xs py-1.5">
                        <input type="text" id="ued_username_${u.id}" value="${escapeAttr(u.username)}" placeholder="اسم المستخدم" class="glass-input font-en text-xs py-1.5">
                        <button type="button" onclick="saveInlineUserEdit(${u.id})" class="brand-accent-bg px-3 py-1.5 rounded-xl font-extrabold">حفظ</button>
                    </div>
                    <div id="usr_activity_${u.id}" class="hidden border-t border-white/10 pt-3 space-y-1.5">
                        <div class="font-black text-[#c94717]">نشاط الحساب</div>
                        ${((db.auditLogs || []).filter(log => String(log.actor || "").toLowerCase() === String(u.username).toLowerCase() || String(log.details || "").includes(`@${u.username}`))).slice(0,50).map(log => `<div class="glass-panel p-2 rounded-lg"><b>${escapeHtml(log.action || "")}</b><div class="opacity-70">${escapeHtml(log.details || "")} • ${escapeHtml(log.time || "")}</div></div>`).join("") || `<div class="opacity-60">لا يوجد نشاط مسجل لهذا الحساب حتى الآن.</div>`}
                    </div>
                </div>
            `;
        }).join("")
        : `<div class="glass-panel p-6 rounded-2xl text-center opacity-60">لا توجد حسابات مسجلة حالياً.</div>`;

    const deletedUsers = (db.users || []).filter(u => u.status === "deleted");
    deletedPanel.innerHTML = deletedUsers.length
        ? deletedUsers.map(u => `
            <div class="glass-panel p-4 rounded-2xl border border-rose-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                    <div class="font-black text-sm">${u.firstName} ${u.lastName} <span class="spec-chip font-en">@${u.username}</span></div>
                    <div class="opacity-70 font-en mt-1">هاتف: ${u.phone} • العنوان: ${u.address}</div>
                </div>
                ${hasPerm("users_manage") ? `
                    <div class="flex gap-1.5">
                        <button onclick="restoreDeletedUser(${u.id})" class="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-bold">استعادة</button>
                        <button onclick="permanentlyDeleteUser(${u.id})" class="bg-rose-600 text-white px-3 py-1.5 rounded-xl font-bold">حذف نهائي</button>
                    </div>
                ` : ""}
            </div>
        `).join("")
        : `<div class="glass-panel p-6 rounded-2xl text-center opacity-60">لا توجد حسابات محذوفة.</div>`;

    const guests = db.guestSessions || [];
    guestsPanel.innerHTML = guests.length
        ? guests.map(g => `
            <div class="glass-panel p-4 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                    <div class="font-black font-en text-[#c94717]">${g.deviceId}</div>
                    <div class="opacity-70 mt-0.5">المنصة: ${g.platform} • أول دخول: ${g.firstSeen} • آخر ظهور: ${g.lastSeen}</div>
                </div>
                <span class="spec-chip font-en">عدد الزيارات: ${g.visitsCount || 1}</span>
            </div>
        `).join("")
        : `<div class="glass-panel p-6 rounded-2xl text-center opacity-60">لا يوجد زوار مسجلون بعد.</div>`;
}

function toggleUserActivity(userId) {
    document.getElementById(`usr_activity_${userId}`)?.classList.toggle("hidden");
}

function saveInlineUserEdit(userId) {
    if (!hasPerm("users_manage")) return;
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;

    const fullName = document.getElementById(`ued_name_${userId}`).value.trim();
    const newPass = document.getElementById(`ued_pass_${userId}`).value;
    const newPhone = document.getElementById(`ued_phone_${userId}`).value.replace(/[^\d]/g, "").trim();
    const newUsername = document.getElementById(`ued_username_${userId}`)?.value.trim();

    if (newUsername && newUsername !== u.username) {
        if ((db.users || []).some(x => x.id !== userId && String(x.username).toLowerCase() === newUsername.toLowerCase())) return alert("اسم المستخدم مستخدم مسبقاً.");
        const oldUsername = u.username;
        u.username = newUsername;
        (db.auditLogs || []).forEach(log => { if (log.actor === oldUsername) log.actor = newUsername; });
    }
    if (fullName) {
        const parts = fullName.split(/\s+/);
        u.firstName = parts[0] || u.firstName;
        u.lastName = parts.slice(1).join(" ") || u.lastName;
        u.name = fullName;
    }
    if (newPass) u.pass = newPass;
    if (newPhone) u.phone = newPhone;

    addAuditLog(db, loggedindex.username, "تعديل بيانات مستخدم", `${u.name} (@${u.username})`);
    saveDB(db);
    renderUsersAndGuestsPanels();
}

function toggleSuspendUser(userId) {
    if (!hasPerm("users_manage")) return alert("ليس لديك صلاحية إيقاف الحسابات.");
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    u.status = u.status === "suspended" ? "active" : "suspended";
    addAuditLog(db, loggedindex.username, u.status === "suspended" ? "إيقاف حساب مستخدم" : "تفعيل حساب مستخدم", `@${u.username}`);
    saveDB(db);
    renderUsersAndGuestsPanels();
}

function softDeleteUser(userId) {
    if (!hasPerm("users_manage")) return alert("ليس لديك صلاحية حذف الحسابات.");
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    u.status = "deleted";
    addAuditLog(db, loggedindex.username, "نقل حساب إلى المحذوفات", `@${u.username}`);
    saveDB(db);
    renderUsersAndGuestsPanels();
}

function restoreDeletedUser(userId) {
    if (!hasPerm("users_manage")) return;
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    u.status = "active";
    addAuditLog(db, loggedindex.username, "استعادة حساب محذوف", `@${u.username}`);
    saveDB(db);
    renderUsersAndGuestsPanels();
}

function permanentlyDeleteUser(userId) {
    if (!hasPerm("users_manage")) return;
    if (!confirm("سيتم حذف هذا الحساب نهائياً، هل أنت متأكد؟")) return;
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    db.users = db.users.filter(x => x.id !== userId);
    addAuditLog(db, loggedindex.username, "حذف حساب نهائياً", u ? `@${u.username}` : String(userId));
    saveDB(db);
    renderUsersAndGuestsPanels();
}

// ==========================================
// 20. إدارة المشرفين وتعديل كلمات السر لجميع الحسابات بما فيها الأساسيين
// ==========================================
function toggleSupervisorPermsMatrix() {
    const mode = document.getElementById("sup_roleMode")?.value || "partial";
    const box = document.getElementById("supPermsMatrixBox");
    if (box) box.classList.toggle("opacity-45", mode === "full");
    document.querySelectorAll(".sup-perm-chk").forEach(chk => {
        chk.disabled = (mode === "full");
        if (mode === "full") chk.checked = true;
    });
}

function resetSupervisorForm() {
    document.getElementById("sup_edit_id").value = "";
    document.getElementById("supFormTitle").innerText = "إنشاء حساب مشرف جديد";
    document.getElementById("sup_name").value = "";
    document.getElementById("sup_username").value = "";
    document.getElementById("sup_pass").value = "";
    document.getElementById("sup_roleMode").value = "partial";
    document.querySelectorAll(".sup-perm-chk").forEach(chk => {
        chk.disabled = false;
        chk.checked = chk.getAttribute("data-perm") === "req_view" || chk.getAttribute("data-perm") === "act_view";
    });
    toggleSupervisorPermsMatrix();
}

function createOrUpdateSupervisor(e) {
    e.preventDefault();
    if (!loggedindex || !loggedindex.isSuper) {
        alert("إدارة المشرفين والصلاحيات متاحة للمدير الأساسي فقط.");
        return;
    }

    const db = getDB();
    const editId = document.getElementById("sup_edit_id").value;
    const name = document.getElementById("sup_name").value.trim();
    const username = document.getElementById("sup_username").value.trim();
    const pass = document.getElementById("sup_pass").value;
    const roleMode = document.getElementById("sup_roleMode").value;

    if (!name || !username || !pass) {
        alert("يرجى تعبئة الاسم واسم المستخدم وكلمة السر.");
        return;
    }

    if (db.indexs.some(a => a.username.toLowerCase() === username.toLowerCase() && String(a.id) !== String(editId))) {
        alert("اسم المستخدم مستخدم مسبقاً.");
        return;
    }

    const perms = {};
    document.querySelectorAll(".sup-perm-chk").forEach(chk => {
        const k = chk.getAttribute("data-perm");
        perms[k] = roleMode === "full" ? true : chk.checked;
    });

    if (editId) {
        const idx = db.indexs.findhome(a => String(a.id) === String(editId));
        if (idx !== -1) {
            db.indexs[idx] = {
                ...db.indexs[idx],
                name,
                username,
                pass,
                roleMode,
                perms: roleMode === "full" ? { ...ALL_SUPERVISOR_PERMS } : perms
            };
            if (loggedindex.id === db.indexs[idx].id) {
                loggedindex = db.indexs[idx];
            }
            addAuditLog(db, loggedindex.username, "تعديل حساب مشرف وصلاحياته", `${name} (@${username})`);
        }
    } else {
        db.indexs.push({
            id: Date.now(),
            name,
            username,
            pass,
            isSuper: false,
            roleMode,
            createdBy: loggedindex.username,
            lastLogin: "-",
            status: "active",
            perms: roleMode === "full" ? { ...ALL_SUPERVISOR_PERMS } : perms
        });
        addAuditLog(db, loggedindex.username, "إنشاء حساب مشرف جديد", `${name} (@${username}) • ${roleMode === "full" ? "كامل" : "جزئي"}`);
    }

    saveDB(db);
    resetSupervisorForm();
    renderSupervisorsManager();
    alert("تم حفظ حساب المشرف والصلاحيات بنجاح.");
}

function editSupervisor(supId) {
    if (!loggedindex || !loggedindex.isSuper) return;
    const db = getDB();
    const sup = db.indexs.find(a => String(a.id) === String(supId));
    if (!sup) return;

    document.getElementById("sup_edit_id").value = sup.id;
    document.getElementById("supFormTitle").innerText = `تعديل الحساب: ${sup.name}`;
    document.getElementById("sup_name").value = sup.name;
    document.getElementById("sup_username").value = sup.username;
    document.getElementById("sup_pass").value = sup.pass;
    document.getElementById("sup_roleMode").value = sup.isSuper ? "full" : (sup.roleMode || "partial");

    document.querySelectorAll(".sup-perm-chk").forEach(chk => {
        const k = chk.getAttribute("data-perm");
        chk.checked = sup.isSuper || sup.roleMode === "full" ? true : Boolean(sup.perms && sup.perms[k]);
    });
    toggleSupervisorPermsMatrix();
    document.getElementById("tab_supervisors").scrollIntoView({ behavior: "smooth" });
}

function changeindexAccountPassword(supId) {
    if (!loggedindex || !loggedindex.isSuper) return;
    const db = getDB();
    const target = db.indexs.find(a => String(a.id) === String(supId));
    if (!target) return;
    const newPass = prompt(`أدخل كلمة السر الجديدة للحساب (${target.name} - @${target.username}):`, target.pass);
    if (newPass === null || !newPass.trim()) return;
    target.pass = newPass.trim();
    if (loggedindex.id === target.id) loggedindex.pass = target.pass;
    addAuditLog(db, loggedindex.username, "تغيير كلمة سر حساب إداري", `${target.name} (@${target.username})`);
    saveDB(db);
    renderSupervisorsManager();
    alert("تم تحديث كلمة السر بنجاح.");
}

function toggleSuspendSupervisor(supId) {
    if (!loggedindex || !loggedindex.isSuper) return;
    const db = getDB();
    const sup = db.indexs.find(a => String(a.id) === String(supId));
    if (!sup || sup.id === loggedindex.id) return;
    sup.status = sup.status === "suspended" ? "active" : "suspended";
    addAuditLog(db, loggedindex.username, sup.status === "suspended" ? "إيقاف حساب مشرف" : "تفعيل حساب مشرف", `@${sup.username}`);
    saveDB(db);
    renderSupervisorsManager();
}

function deleteSupervisor(supId) {
    if (!loggedindex || !loggedindex.isSuper) return;
    const db = getDB();
    const sup = db.indexs.find(a => String(a.id) === String(supId));
    if (!sup || sup.id === loggedindex.id) return;
    if (!confirm(`هل أنت متأكد من حذف حساب المشرف (${sup.name})؟`)) return;
    db.indexs = db.indexs.filter(a => String(a.id) !== String(supId));
    addAuditLog(db, loggedindex.username, "حذف حساب مشرف", `@${sup.username}`);
    saveDB(db);
    renderSupervisorsManager();
}

function renderSupervisorsManager() {
    const container = document.getElementById("supervisorsListContainer");
    if (!container) return;
    if (!loggedindex || !loggedindex.isSuper) {
        container.innerHTML = `<div class="glass-panel p-5 rounded-2xl text-center text-xs opacity-65">هذا القسم مخصص للمدير الأساسي.</div>`;
        return;
    }

    const db = getDB();
    const permLabels = {
        req_view: "مشاهدة الطلبات",
        req_approve: "اعتماد الطلبات",
        req_reject: "رفض الطلبات",
        act_view: "مشاهدة العروض",
        act_edit: "تعديل العروض",
        act_laqta: "لقطة ومستعجل",
        act_sold: "تحديد مباع",
        act_hide: "إخفاء/إظهار",
        act_delete: "حذف العروض",
        dir_add: "إضافة مباشرة",
        fields_manage: "تفاصيل العروض والمهن",
        promo_view: "مشاهدة الإعلانات",
        promo_manage: "إدارة الإعلانات",
        promo_pricing: "الباقات والأسعار",
        stats_views: "المشاهدات والأجهزة",
        users_view: "مشاهدة الحسابات",
        users_manage: "إدارة الحسابات",
        cms_manage: "إعدادات الموقع",
        audit_view: "سجل العمليات"
    };

    container.innerHTML = (db.indexs || []).map(sup => {
        const isFull = sup.isSuper || sup.roleMode === "full";
        const activePermsChips = isFull
            ? `<span class="spec-chip text-emerald-400 font-black">صلاحيات كاملة</span>`
            : Object.keys(permLabels)
                .filter(k => sup.perms && sup.perms[k])
                .map(k => `<span class="spec-chip">${permLabels[k]}</span>`)
                .join("");

        return `
            <div class="glass-panel p-4 rounded-2xl border border-white/10 space-y-2.5 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="font-black text-sm">${sup.name}</span>
                            <span class="spec-chip font-en">@${sup.username}</span>
                            <span class="spec-chip font-en">كلمة السر: ${sup.pass}</span>
                            <span class="spec-chip ${sup.status === 'suspended' ? 'text-amber-500 font-black' : 'text-emerald-500'}">${sup.status === 'suspended' ? 'موقوف' : 'نشط'}</span>
                        </div>
                        <div class="opacity-65 font-en mt-1">أُنشئ بواسطة: ${sup.createdBy || "النظام"} • آخر دخول: ${sup.lastLogin || "-"}</div>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        <button onclick="changeindexAccountPassword(${sup.id})" class="bg-amber-500/20 text-amber-400 px-3 py-1.5 rounded-xl font-bold">تغيير كلمة السر</button>
                        <button onclick="editSupervisor(${sup.id})" class="nav-pill px-3 py-1.5 rounded-xl font-bold">تعديل</button>
                        ${sup.id !== loggedindex.id ? `
                            <button onclick="toggleSuspendSupervisor(${sup.id})" class="nav-pill px-3 py-1.5 rounded-xl font-bold">${sup.status === 'suspended' ? 'تفعيل' : 'إيقاف'}</button>
                            <button onclick="deleteSupervisor(${sup.id})" class="bg-rose-600 text-white px-3 py-1.5 rounded-xl font-bold">حذف</button>
                        ` : ""}
                    </div>
                </div>
                <div class="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                    ${activePermsChips || `<span class="opacity-60">لا توجد صلاحيات مفعلة.</span>`}
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// 21. إعدادات الموقع (اللوغو، أرقام الواتساب، الميديا، الكليشة، الروابط)
// ==========================================
function handleLogoFileUpload(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        document.getElementById("cms_logoData").value = reader.result;
        const prev = document.getElementById("cmsLogoPreview");
        if (prev) {
            prev.src = reader.result;
            prev.classList.remove("hidden");
        }
    };
    reader.readAsDataURL(file);
}

function saveSiteLogoSetting() {
    if (!hasPerm("cms_manage")) return alert("ليس لديك صلاحية تعديل الشعار.");
    const logoData = document.getElementById("cms_logoData").value.trim();
    if (!logoData) return alert("يرجى اختيار صورة شعار أولاً.");
    const db = getDB();
    db.settings.siteLogo = logoData;
    addAuditLog(db, loggedindex.username, "تحديث شعار المنصة", "تم رفع شعار جديد");
    saveDB(db);
    applySiteLogos();
    alert("تم حفظ الشعار الجديد وتطبيقه على الموقع.");
}

function resetSiteLogoDefault() {
    if (!hasPerm("cms_manage")) return alert("ليس لديك صلاحية تعديل الشعار.");
    const db = getDB();
    db.settings.siteLogo = "";
    document.getElementById("cms_logoData").value = "";
    addAuditLog(db, loggedindex.username, "استعادة الشعار الافتراضي", "");
    saveDB(db);
    applySiteLogos();
    alert("تمت استعادة الشعار الافتراضي.");
}

function savePurchaseWhatsappNumbers() {
    if (!hasPerm("cms_manage")) return alert("ليس لديك صلاحية تعديل أرقام الواتساب.");
    const db = getDB();
    db.settings.carsPurchaseWhatsapp = document.getElementById("cms_carsPurchaseWa").value.replace(/[^\d]/g, "").trim();
    db.settings.realestatePurchaseWhatsapp = document.getElementById("cms_realPurchaseWa").value.replace(/[^\d]/g, "").trim();
    addAuditLog(db, loggedindex.username, "تحديث أرقام واتساب طلبات الشراء والطلبات", `سيارات: ${db.settings.carsPurchaseWhatsapp} • عقارات: ${db.settings.realestatePurchaseWhatsapp}`);
    saveDB(db);
    alert("تم حفظ أرقام الواتساب بنجاح.");
}

function saveHeroMediaSettings() {
    if (!hasPerm("cms_manage")) return alert("ليس لديك صلاحية تعديل وسائط الواجهة.");
    const db = getDB();
    db.settings.heroMedia = {
        carsType: document.getElementById("cms_heroCarsType").value,
        carsUrl: document.getElementById("cms_heroCarsUrl").value.trim() || defaultData.settings.heroMedia.carsUrl,
        realType: document.getElementById("cms_heroRealType").value,
        realUrl: document.getElementById("cms_heroRealUrl").value.trim() || defaultData.settings.heroMedia.realUrl
    };
    addAuditLog(db, loggedindex.username, "تحديث صور وفيديوهات الواجهة", "سيارات وعقارات");
    saveDB(db);
    alert("تم حفظ وسائط الواجهة بنجاح.");
}

function renderCmsindexFields() {
    const db = getDB();
    const tagEl = document.getElementById("cms_footerTagline");
    if (tagEl) tagEl.value = db.settings.footerTagline || "";

    const carsWaEl = document.getElementById("cms_carsPurchaseWa");
    const realWaEl = document.getElementById("cms_realPurchaseWa");
    if (carsWaEl) carsWaEl.value = db.settings.carsPurchaseWhatsapp || "";
    if (realWaEl) realWaEl.value = db.settings.realestatePurchaseWhatsapp || "";

    const hm = db.settings.heroMedia || defaultData.settings.heroMedia;
    if (document.getElementById("cms_heroCarsType")) document.getElementById("cms_heroCarsType").value = hm.carsType || "image";
    if (document.getElementById("cms_heroCarsUrl")) document.getElementById("cms_heroCarsUrl").value = hm.carsUrl || "";
    if (document.getElementById("cms_heroRealType")) document.getElementById("cms_heroRealType").value = hm.realType || "image";
    if (document.getElementById("cms_heroRealUrl")) document.getElementById("cms_heroRealUrl").value = hm.realUrl || "";

    const waList = document.getElementById("indexWhatsappList");
    if (waList) {
        waList.innerHTML = (db.settings.whatsappNumbers || []).map((w, idx) => `
            <div class="flex items-center justify-between glass-panel p-2.5 rounded-xl text-xs">
                <span><strong>${w.label}</strong> — <span class="font-en">${w.number}</span></span>
                <button type="button" onclick="deleteWhatsappNumberItem(${idx})" class="bg-rose-600 text-white px-2.5 py-1 rounded-lg font-bold">حذف</button>
            </div>
        `).join("") || `<div class="text-xs opacity-60">لا توجد أرقام مضافة.</div>`;
    }

    const socList = document.getElementById("indexSocialLinksList");
    if (socList) {
        socList.innerHTML = (db.settings.socialLinks || []).map((s, idx) => `
            <div class="flex items-center justify-between glass-panel p-2.5 rounded-xl text-xs">
                <span class="truncate"><strong>${s.name}</strong> — <span class="font-en opacity-75">${s.url}</span></span>
                <button type="button" onclick="deleteSocialLinkItem(${idx})" class="bg-rose-600 text-white px-2.5 py-1 rounded-lg font-bold">حذف</button>
            </div>
        `).join("") || `<div class="text-xs opacity-60">لا توجد روابط مضافة.</div>`;
    }
}

function addWhatsappNumberItem() {
    if (!hasPerm("cms_manage")) return alert("ليس لديك صلاحية تعديل الإعدادات.");
    const label = document.getElementById("new_wa_label").value.trim();
    const number = document.getElementById("new_wa_number").value.replace(/[^\d]/g, "").trim();
    if (!label || !number) return alert("يرجى إدخال اسم القسم ورقم الواتساب.");
    const db = getDB();
    db.settings.whatsappNumbers.push({ label, number });
    addAuditLog(db, loggedindex.username, "إضافة رقم واتساب", `${label} (${number})`);
    saveDB(db);
    document.getElementById("new_wa_label").value = "";
    document.getElementById("new_wa_number").value = "";
    renderCmsindexFields();
}

function deleteWhatsappNumberItem(idx) {
    if (!hasPerm("cms_manage")) return;
    const db = getDB();
    db.settings.whatsappNumbers.splice(idx, 1);
    saveDB(db);
    renderCmsindexFields();
}

function addSocialLinkItem() {
    if (!hasPerm("cms_manage")) return alert("ليس لديك صلاحية تعديل الإعدادات.");
    const name = document.getElementById("new_soc_name").value.trim();
    const url = document.getElementById("new_soc_url").value.trim();
    if (!name || !url) return alert("يرجى إدخال اسم المنصة والرابط.");
    const db = getDB();
    db.settings.socialLinks.push({ name, url, icon: "fa-solid fa-globe text-[#c94717]" });
    addAuditLog(db, loggedindex.username, "إضافة رابط منصة", `${name} (${url})`);
    saveDB(db);
    document.getElementById("new_soc_name").value = "";
    document.getElementById("new_soc_url").value = "";
    renderCmsindexFields();
}

function deleteSocialLinkItem(idx) {
    if (!hasPerm("cms_manage")) return;
    const db = getDB();
    db.settings.socialLinks.splice(idx, 1);
    saveDB(db);
    renderCmsindexFields();
}

function saveCmsSettings() {
    if (!hasPerm("cms_manage")) return alert("ليس لديك صلاحية حفظ الإعدادات.");
    const db = getDB();
    db.settings.footerTagline = document.getElementById("cms_footerTagline").value.trim();
    addAuditLog(db, loggedindex.username, "حفظ إعدادات الموقع العامة", "الكليشة والروابط والأرقام");
    saveDB(db);
    alert("تم حفظ جميع إعدادات الموقع بنجاح.");
}

function renderAuditLogs() {
    const container = document.getElementById("auditLogsContainer");
    if (!container) return;
    if (!hasPerm("audit_view")) {
        container.innerHTML = `<div class="glass-panel p-6 rounded-2xl text-center text-xs opacity-65">ليس لديك صلاحية مشاهدة سجل العمليات.</div>`;
        return;
    }
    const db = getDB();
    const logs = db.auditLogs || [];
    container.innerHTML = logs.length
        ? logs.map(l => `
            <div class="glass-panel p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                    <span class="brand-accent-bg px-2.5 py-0.5 rounded-full text-[10px] font-black font-en">@${l.actor}</span>
                    <span class="font-extrabold mr-1.5">${l.action}</span>
                    ${l.details ? `<span class="opacity-75 mr-1">— ${l.details}</span>` : ""}
                </div>
                <span class="font-en opacity-60 text-[11px]">${l.time}</span>
            </div>
        `).join("")
        : `<div class="glass-panel p-6 rounded-2xl text-center opacity-60 text-xs">لا توجد عمليات مسجلة بعد.</div>`;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}

function escapeAttr(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function startCloudSync() {
    const ref = typeof CLOUD_DOC_REF !== "undefined"
        ? CLOUD_DOC_REF
        : (typeof firestoreDB !== "undefined" && firestoreDB ? firestoreDB.collection("sayarto2_store").doc("main_db") : null);
    if (!ref) return;

    ref.get().then(doc => {
        if (doc.exists && doc.data()) {
            localStorage.setItem("sayarto_bayto_v8_clean", JSON.stringify(doc.data()));
            refreshUIOnCloudUpdate();
        } else {
            ref.set(JSON.parse(JSON.stringify(getDB()))).catch(() => {});
        }
    }).catch(err => console.error("Firestore initial fetch error:", err));

    ref.onSnapshot(doc => {
        if (!doc.exists || !doc.data()) return;
        const cloudJson = JSON.stringify(doc.data());
        const localJson = localStorage.getItem("sayarto_bayto_v8_clean");
        if (cloudJson !== localJson) {
            localStorage.setItem("sayarto_bayto_v8_clean", cloudJson);
            refreshUIOnCloudUpdate();
        }
    });
}

function refreshUIOnCloudUpdate() {
    if (typeof applySiteLogos === "function") applySiteLogos();
    if (document.getElementById("heroMediaFrame")) {
        if (typeof renderUserHeaderAccount === "function") renderUserHeaderAccount();
        if (typeof renderUserNotifications === "function") renderUserNotifications();
        if (typeof renderAdRectangleShowcase === "function") renderAdRectangleShowcase();
        if (typeof renderListings === "function") renderListings();
        if (typeof renderServicesAndTips === "function") renderServicesAndTips();
    }
    if (typeof loggedindex !== "undefined" && loggedindex && typeof renderindexDashboard === "function") {
        renderindexDashboard();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    startCloudSync();
});
