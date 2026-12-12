
/* =========================================
   DRINKFLOW - BEVERAGE MANAGEMENT SYSTEM
   Frontend JavaScript
========================================= */

// ข้อมูลเดือน
const MONTHS = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.',
    'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.',
    'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];


// =========================================
// 1. INITIAL DATA
// =========================================

// ข้อมูลเมนูเครื่องดื่ม
const DEFAULT_MENUS = [
    { id: 1, name: 'ชาไทย', category: 'ชา', price: 35 },
    { id: 2, name: 'ลาเต้เย็น', category: 'กาแฟ', price: 55 },
    { id: 3, name: 'โกโก้', category: 'นม', price: 45 }
];


// ข้อมูลยอดขาย
const DEFAULT_SALES = [
    { id: 1, menuId: 1, month: 1, year: 2026, quantity: 120 },
    { id: 2, menuId: 2, month: 1, year: 2026, quantity: 85 },
    { id: 3, menuId: 3, month: 2, year: 2026, quantity: 96 },
    { id: 4, menuId: 1, month: 2, year: 2026, quantity: 145 },
    { id: 5, menuId: 2, month: 3, year: 2026, quantity: 110 },
    { id: 6, menuId: 3, month: 3, year: 2026, quantity: 75 },
    { id: 7, menuId: 1, month: 4, year: 2026, quantity: 132 }
];


// =========================================
// 2. LOCAL STORAGE
// =========================================

const readStore = (key, fallback) => {
    try {
        const value = localStorage.getItem(key);

        return value
            ? JSON.parse(value)
            : structuredClone(fallback);

    } catch {
        return structuredClone(fallback);
    }
};

let menus = readStore('drinkflow_menus', DEFAULT_MENUS);

let sales = readStore('drinkflow_sales', DEFAULT_SALES);

let pendingDelete = null;


// =========================================
// 3. BOOTSTRAP COMPONENTS
// =========================================

const menuModal = new bootstrap.Modal(
    document.getElementById('menuModal')
);

const saleModal = new bootstrap.Modal(
    document.getElementById('saleModal')
);

const confirmModal = new bootstrap.Modal(
    document.getElementById('confirmModal')
);

const toast = new bootstrap.Toast(
    document.getElementById('appToast'),
    { delay: 2600 }
);


// =========================================
// 4. HELPER FUNCTIONS
// =========================================

const $ = id => document.getElementById(id);

const money = n =>
    '฿' + Number(n || 0).toLocaleString('th-TH');

const number = n =>
    Number(n || 0).toLocaleString('th-TH');

const menuById = id =>
    menus.find(m => m.id === Number(id));


// คำนวณรายได้
const revenueFor = sale =>
    (menuById(sale.menuId)?.price || 0) * sale.quantity;


// บันทึกข้อมูลใน Browser
const saveStore = () => {

    localStorage.setItem(
        'drinkflow_menus',
        JSON.stringify(menus)
    );

    localStorage.setItem(
        'drinkflow_sales',
        JSON.stringify(sales)
    );

};


// แสดงข้อความแจ้งเตือน
function notify(message) {

    $('toastMessage').textContent = message;

    toast.show();

}


// ป้องกัน HTML ที่ผู้ใช้กรอก
function escapeHtml(value) {

    return String(value).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));

}


// =========================================
// 5. NAVIGATION
// =========================================

function showPage(page) {

    document.querySelectorAll('.page-section')
        .forEach(section => {
            section.classList.remove('active');
        });

    $(page + 'Page').classList.add('active');


    document.querySelectorAll('.sidebar .nav-link')
        .forEach(link => {
            link.classList.toggle(
                'active',
                link.dataset.page === page
            );
        });


    const titles = {
        home: 'ภาพรวม Dashboard',
        menus: 'จัดการเมนูเครื่องดื่ม',
        sales: 'จัดการยอดขายรายเดือน'
    };

    $('pageTitle').textContent = titles[page];

    $('sidebar').classList.remove('show');


    if (page === 'home') renderDashboard();

    if (page === 'menus') renderMenus();

    if (page === 'sales') renderSales();

}


// เปลี่ยนหน้า
document.querySelectorAll('[data-page]').forEach(link => {

    link.addEventListener('click', event => {

        event.preventDefault();

        showPage(link.dataset.page);

    });

});


// ปุ่มดูยอดขายทั้งหมด
document.querySelectorAll('[data-go]').forEach(button => {

    button.addEventListener('click', () => {

        showPage(button.dataset.go);

    });

});


// เปิด Sidebar บนมือถือ
$('menuToggle').addEventListener('click', () => {

    $('sidebar').classList.toggle('show');

});


// คลิกด้านนอกเพื่อปิด Sidebar
document.addEventListener('click', event => {

    if (
        window.innerWidth < 992 &&
        $('sidebar').classList.contains('show') &&
        !$('sidebar').contains(event.target) &&
        !$('menuToggle').contains(event.target)
    ) {

        $('sidebar').classList.remove('show');

    }

});


// =========================================
// 6. DASHBOARD
// =========================================

function renderDashboard() {

    // จำนวนแก้วทั้งหมด
    const totalCups = sales.reduce(
        (sum, sale) => sum + sale.quantity,
        0
    );


    // รายได้ทั้งหมด
    const totalRevenue = sales.reduce(
        (sum, sale) => sum + revenueFor(sale),
        0
    );


    // รวมยอดขายแยกตามเมนู
    const menuTotals = menus.map(menu => {

        const cups = sales
            .filter(sale => sale.menuId === menu.id)
            .reduce((sum, sale) => sum + sale.quantity, 0);

        return {
            ...menu,
            cups
        };

    }).sort((a, b) => b.cups - a.cups);


    // แสดงข้อมูล Cards
    $('totalMenus').textContent = number(menus.length);

    $('totalCups').textContent = number(totalCups);

    $('totalRevenue').textContent = money(totalRevenue);

    $('topMenu').textContent =
        menuTotals[0]?.cups
            ? menuTotals[0].name
            : '-';


    // เลือกปีสำหรับกราฟ
    const years = [...new Set(
        sales.map(sale => sale.year)
    )].sort((a, b) => b - a);

    const yearSelect = $('dashboardYear');

    const selected = yearSelect.value;

    yearSelect.innerHTML = years.map(year => `
        <option value="${year}">
            ${year}
        </option>
    `).join('') || '<option value="">ไม่มีข้อมูล</option>';


    if (years.includes(Number(selected))) {

        yearSelect.value = selected;

    }


    const year = Number(
        yearSelect.value || years[0]
    );


    // คำนวณยอดขายรายเดือน
    const monthly = MONTHS.map((month, index) => {

        return sales
            .filter(sale =>
                sale.year === year &&
                sale.month === index + 1
            )
            .reduce((sum, sale) => sum + sale.quantity, 0);

    });


    const max = Math.max(...monthly, 1);


    // สร้างกราฟ
    $('monthlyChart').innerHTML = monthly.map((value, index) => `

        <div class="bar-column">

            <span class="bar-value">
                ${value ? number(value) : ''}
            </span>

            <div
                class="bar"
                style="height:${Math.max(
                    value / max * 78,
                    value ? 3 : 0
                )}%">
            </div>

            <span class="bar-month">
                ${MONTHS[index]}
            </span>

        </div>

    `).join('');


    // แสดงเมนูขายดี
    $('topMenuList').innerHTML = menuTotals.length

        ? menuTotals.slice(0, 5).map((menu, index) => `

            <div class="rank-item">

                <div class="rank-number">
                    ${index + 1}
                </div>

                <div>

                    <div class="rank-name">
                        ${escapeHtml(menu.name)}
                    </div>

                    <div class="rank-meta">
                        ${escapeHtml(menu.category)}
                        · ${number(menu.cups)} แก้ว
                    </div>

                    <div class="rank-track">
                        <span style="width:${
                            menuTotals[0].cups
                                ? menu.cups / menuTotals[0].cups * 100
                                : 0
                        }%"></span>
                    </div>

                </div>

                <div class="rank-value">
                    ${number(menu.cups)}
                </div>

            </div>

        `).join('')

        : '<div class="empty-state">ยังไม่มีเมนู</div>';


    // รายการขายล่าสุด
    const latest = [...sales]
        .sort((a, b) =>
            b.year - a.year ||
            b.month - a.month ||
            b.id - a.id
        )
        .slice(0, 5);


    $('recentSales').innerHTML = latest.map(sale => `

        <tr>

            <td>
                <div class="item-name">
                    ${escapeHtml(
                        menuById(sale.menuId)?.name || 'ไม่พบเมนู'
                    )}
                </div>
            </td>

            <td>
                ${MONTHS[sale.month - 1]} ${sale.year}
            </td>

            <td>
                ${number(sale.quantity)} แก้ว
            </td>

            <td class="text-end amount">
                ${money(revenueFor(sale))}
            </td>

        </tr>

    `).join('') || `
        <tr>
            <td colspan="4" class="text-center muted">
                ยังไม่มีรายการขาย
            </td>
        </tr>
    `;

}


// เปลี่ยนปีในกราฟ
$('dashboardYear').addEventListener('change', renderDashboard);


// =========================================
// 7. MENU - READ
// =========================================

function renderMenus() {

    const q = $('menuSearch')
        .value.trim().toLowerCase();


    // Search
    const filtered = menus.filter(menu =>

        menu.name.toLowerCase().includes(q) ||

        menu.category.toLowerCase().includes(q)

    );


    $('menuCount').textContent =
        `${filtered.length} / ${menus.length} รายการ`;


    // แสดงข้อมูลในตาราง
    $('menuTable').innerHTML = filtered.map(menu => `

        <tr>

            <td>#${menu.id}</td>

            <td>
                <div class="item-name">
                    ${escapeHtml(menu.name)}
                </div>
            </td>

            <td>
                <span class="category-pill">
                    ${escapeHtml(menu.category)}
                </span>
            </td>

            <td class="amount">
                ${money(menu.price)}
            </td>

            <td class="text-end">

                <button
                    class="action-btn"
                    data-edit-menu="${menu.id}">
                    แก้ไข
                </button>

                <button
                    class="action-btn delete-btn"
                    data-delete-menu="${menu.id}">
                    ลบ
                </button>

            </td>

        </tr>

    `).join('');


    $('menuEmpty').classList.toggle(
        'd-none',
        filtered.length !== 0
    );

}


// ค้นหาเมนู
$('menuSearch').addEventListener('input', renderMenus);


// =========================================
// 8. MENU - CREATE
// =========================================

$('addMenuBtn').addEventListener('click', () => {

    openMenuForm();

});


function openMenuForm(id = null) {

    $('menuForm').reset();

    $('menuId').value = '';

    $('menuModalTitle').textContent = id
        ? 'แก้ไขข้อมูลเมนู'
        : 'เพิ่มเมนูใหม่';


    if (id) {

        const menu = menuById(id);

        if (!menu) return;

        $('menuId').value = menu.id;

        $('menuName').value = menu.name;

        $('menuCategory').value = menu.category;

        $('menuPrice').value = menu.price;

    }


    menuModal.show();

}


// =========================================
// 9. MENU - UPDATE / DELETE
// =========================================

$('menuTable').addEventListener('click', event => {

    const edit = event.target.closest('[data-edit-menu]');

    const del = event.target.closest('[data-delete-menu]');


    if (edit) {

        openMenuForm(Number(edit.dataset.editMenu));

    }


    if (del) {

        askDelete(
            'menu',
            Number(del.dataset.deleteMenu)
        );

    }

});


// CREATE + UPDATE
$('menuForm').addEventListener('submit', event => {

    event.preventDefault();


    const id = Number($('menuId').value);

    const name = $('menuName').value.trim();

    const category = $('menuCategory').value;

    const price = Number($('menuPrice').value);


    // ตรวจสอบข้อมูล
    if (
        !name ||
        !category ||
        !Number.isFinite(price) ||
        price <= 0
    ) {

        notify('กรุณากรอกข้อมูลให้ถูกต้อง');

        return;

    }


    // ป้องกันชื่อเมนูซ้ำ
    if (menus.some(menu =>
        menu.name.toLowerCase() === name.toLowerCase() &&
        menu.id !== id
    )) {

        notify('มีชื่อเมนูนี้อยู่แล้ว');

        return;

    }


    // UPDATE
    if (id) {

        menus = menus.map(menu =>

            menu.id === id

                ? { ...menu, name, category, price }

                : menu

        );

        notify('แก้ไขเมนูในข้อมูลตัวอย่างแล้ว');

    }

    // CREATE
    else {

        menus.push({

            id: Math.max(
                0,
                ...menus.map(menu => menu.id)
            ) + 1,

            name,

            category,

            price

        });

        notify('เพิ่มเมนูในข้อมูลตัวอย่างแล้ว');

    }


    saveStore();

    menuModal.hide();

    renderMenus();

    renderDashboard();

    renderSales();

});


// =========================================
// 10. SALES FORM
// =========================================

function populateSaleForm() {

    // แสดงรายชื่อเมนู
    $('saleMenu').innerHTML = menus.map(menu => `

        <option value="${menu.id}">
            ${escapeHtml(menu.name)}
            — ${money(menu.price)}
        </option>

    `).join('');


    // แสดงเดือน
    $('saleMonth').innerHTML = MONTHS.map(
        (month, index) => `

            <option value="${index + 1}">
                ${month}
            </option>

        `
    ).join('');

}


// =========================================
// 11. SALES - READ
// =========================================

function renderSales() {

    populateSaleForm();


    // รักษาปีที่เลือกไว้
    const previousYear = $('yearFilter').value;

    const years = [...new Set(
        sales.map(sale => sale.year)
    )].sort((a, b) => b - a);


    $('yearFilter').innerHTML = `
        <option value="">ทุกปี</option>
        ${years.map(year => `
            <option value="${year}">
                ${year}
            </option>
        `).join('')}
    `;


    if (years.includes(Number(previousYear))) {

        $('yearFilter').value = previousYear;

    }


    const q = $('salesSearch').value
        .trim().toLowerCase();

    const month = $('monthFilter').value;

    const year = $('yearFilter').value;


    // Search + Filter
    const filtered = sales.filter(sale => {

        const menuName = (
            menuById(sale.menuId)?.name || ''
        ).toLowerCase();


        return (

            menuName.includes(q) &&

            (!month || sale.month === Number(month)) &&

            (!year || sale.year === Number(year))

        );

    }).sort((a, b) =>

        b.year - a.year ||
        b.month - a.month ||
        b.id - a.id

    );


    // แสดงข้อมูลยอดขาย
    $('salesTable').innerHTML = filtered.map(sale => `

        <tr>

            <td>#${sale.id}</td>

            <td>
                <div class="item-name">
                    ${escapeHtml(
                        menuById(sale.menuId)?.name || 'ไม่พบเมนู'
                    )}
                </div>
            </td>

            <td>
                ${MONTHS[sale.month - 1]} ${sale.year}
            </td>

            <td>
                ${number(sale.quantity)} แก้ว
            </td>

            <td>
                ${money(menuById(sale.menuId)?.price || 0)}
            </td>

            <td class="amount">
                ${money(revenueFor(sale))}
            </td>

            <td class="text-end">

                <button
                    class="action-btn"
                    data-edit-sale="${sale.id}">
                    แก้ไข
                </button>

                <button
                    class="action-btn delete-btn"
                    data-delete-sale="${sale.id}">
                    ลบ
                </button>

            </td>

        </tr>

    `).join('');


    // Empty state
    $('salesEmpty').classList.toggle(
        'd-none',
        filtered.length !== 0
    );


    // Summary
    $('filteredCups').textContent = number(

        filtered.reduce(
            (sum, sale) => sum + sale.quantity,
            0
        )

    );


    $('filteredRevenue').textContent = money(

        filtered.reduce(
            (sum, sale) => sum + revenueFor(sale),
            0
        )

    );


    $('filteredRows').textContent = number(filtered.length);

}


// Search และ Filter
['salesSearch', 'monthFilter', 'yearFilter'].forEach(id => {

    $(id).addEventListener(

        id === 'salesSearch' ? 'input' : 'change',

        renderSales

    );

});


// =========================================
// 12. SALES - CREATE
// =========================================

$('addSaleBtn').addEventListener('click', () => {

    openSaleForm();

});


function openSaleForm(id = null) {

    if (!menus.length) {

        notify('กรุณาเพิ่มเมนูก่อนบันทึกยอดขาย');

        return;

    }


    $('saleForm').reset();

    $('saleId').value = '';

    populateSaleForm();


    $('saleModalTitle').textContent = id
        ? 'แก้ไขรายการยอดขาย'
        : 'เพิ่มรายการยอดขาย';


    const now = new Date();

    $('saleMonth').value = String(
        now.getMonth() + 1
    );

    $('saleYear').value = now.getFullYear();


    // กรณีแก้ไข
    if (id) {

        const sale = sales.find(
            item => item.id === id
        );

        if (!sale) return;

        $('saleId').value = sale.id;

        $('saleMenu').value = sale.menuId;

        $('saleMonth').value = sale.month;

        $('saleYear').value = sale.year;

        $('saleQuantity').value = sale.quantity;

    }


    saleModal.show();

}


// =========================================
// 13. SALES - UPDATE / DELETE
// =========================================

$('salesTable').addEventListener('click', event => {

    const edit = event.target.closest('[data-edit-sale]');

    const del = event.target.closest('[data-delete-sale]');


    if (edit) {

        openSaleForm(
            Number(edit.dataset.editSale)
        );

    }


    if (del) {

        askDelete(
            'sale',
            Number(del.dataset.deleteSale)
        );

    }

});


// CREATE + UPDATE
$('saleForm').addEventListener('submit', event => {

    event.preventDefault();


    const id = Number($('saleId').value);

    const menuId = Number($('saleMenu').value);

    const month = Number($('saleMonth').value);

    const year = Number($('saleYear').value);

    const quantity = Number($('saleQuantity').value);


    // ตรวจสอบข้อมูล
    if (

        !menuById(menuId) ||

        month < 1 ||

        month > 12 ||

        year < 2020 ||

        year > 2100 ||

        !Number.isInteger(quantity) ||

        quantity < 1

    ) {

        notify('กรุณาตรวจสอบข้อมูลยอดขาย');

        return;

    }


    // UPDATE
    if (id) {

        sales = sales.map(sale =>

            sale.id === id

                ? { id, menuId, month, year, quantity }

                : sale

        );

        notify('แก้ไขยอดขายในข้อมูลตัวอย่างแล้ว');

    }

    // CREATE
    else {

        sales.push({

            id: Math.max(
                0,
                ...sales.map(sale => sale.id)
            ) + 1,

            menuId,

            month,

            year,

            quantity

        });

        notify('เพิ่มยอดขายในข้อมูลตัวอย่างแล้ว');

    }


    saveStore();

    saleModal.hide();

    renderSales();

    renderDashboard();

});


// =========================================
// 14. DELETE CONFIRMATION
// =========================================

function askDelete(type, id) {

    pendingDelete = { type, id };


    $('confirmText').textContent =

        type === 'menu'

            ? 'เมนูที่ถูกลบจะไม่สามารถเลือกในรายการขายใหม่ได้ และรายการขายเดิมจะยังคงอยู่'

            : 'คุณต้องการลบรายการยอดขายนี้ใช่หรือไม่';


    confirmModal.show();

}


// ยืนยันการลบ
$('confirmDeleteBtn').addEventListener('click', () => {

    if (!pendingDelete) return;


    // DELETE MENU
    if (pendingDelete.type === 'menu') {

        menus = menus.filter(
            menu => menu.id !== pendingDelete.id
        );

        notify('ลบเมนูจากข้อมูลตัวอย่างแล้ว');

    }


    // DELETE SALES
    else {

        sales = sales.filter(
            sale => sale.id !== pendingDelete.id
        );

        notify('ลบรายการยอดขายจากข้อมูลตัวอย่างแล้ว');

    }


    saveStore();

    pendingDelete = null;

    confirmModal.hide();

    renderMenus();

    renderSales();

    renderDashboard();

});


// =========================================
// 15. INITIALIZATION
// =========================================

function init() {

    // วันที่ปัจจุบัน
    $('todayLabel').textContent =
        new Intl.DateTimeFormat('th-TH', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }).format(new Date());


    // ตัวเลือกเดือน
    $('monthFilter').innerHTML = `

        <option value="">
            ทุกเดือน
        </option>

        ${MONTHS.map((month, index) => `

            <option value="${index + 1}">
                ${month}
            </option>

        `).join('')}

    `;


    // เริ่มต้นแสดงข้อมูล
    renderDashboard();

    renderMenus();

    renderSales();

}


// เรียกใช้งานระบบ
init();
