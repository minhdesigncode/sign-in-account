// 1. Lấy các phần tử HTML
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const switchToSignupLink = document.getElementById('switch-to-signup');
const switchToLoginLink = document.getElementById('switch-to-login');
const messageBox = document.getElementById('message');
const logoutButton = document.getElementById('logout-button');
const formBox = document.querySelector('.form-box'); 

// Biến lưu trữ key cho localStorage
const USER_ACCOUNT_KEY = 'userAccount';
const IS_LOGGED_IN_KEY = 'isLoggedIn';

// 2. Hàm chuyển đổi form (chỉ hoạt động khi cả 2 đối số là form)
function switchForm(showForm, hideForm) {
    if (showForm) {
        showForm.classList.remove('hidden');
        showForm.classList.add('active');
    }
    if (hideForm) {
        hideForm.classList.remove('active');
        hideForm.classList.add('hidden');
    }
    messageBox.style.display = 'none'; // Ẩn thông báo khi chuyển form
}

// 3. Hàm hiển thị thông báo
function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = `message ${type}`; 
    messageBox.style.display = 'block';
    
    // Tự động ẩn thông báo sau 3 giây (3000ms)
    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 3000);
}

// 4. Lắng nghe sự kiện chuyển đổi form
switchToSignupLink.addEventListener('click', () => {
    switchForm(signupForm, loginForm);
});

switchToLoginLink.addEventListener('click', () => {
    switchForm(loginForm, signupForm);
});

// 5. Xử lý Đăng Ký
signupForm.addEventListener('submit', function(event) {
    event.preventDefault(); 
    
    // Lấy giá trị input (Đã sửa lỗi)
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    
    // Xác thực tối thiểu
    if (password.length < 6) {
        showMessage('Mật khẩu phải có ít nhất 6 ký tự.', 'error');
        return;
    }

    // Lưu tài khoản vào localStorage
    const newAccount = { name: name, email: email, password: password };
    try {
        // Kiểm tra xem email đã tồn tại chưa (Nếu muốn hỗ trợ nhiều người dùng)
        // Trong ví dụ này, ta chỉ cho phép 1 tài khoản
        
        localStorage.setItem(USER_ACCOUNT_KEY, JSON.stringify(newAccount));
        showMessage(`Đăng ký thành công! Chào mừng ${name}. Vui lòng đăng nhập.`, 'success');
        
        // Sau khi đăng ký thành công, chuyển sang form đăng nhập
        setTimeout(() => {
            switchForm(loginForm, signupForm);
            signupForm.reset(); 
        }, 1500); 
    } catch (e) {
        showMessage('Lỗi: Không thể lưu dữ liệu vào trình duyệt.', 'error');
    }
});

/**
 * 7. Hàm kiểm tra trạng thái đăng nhập và điều chỉnh giao diện
 * Tham số showMessageOnLoad được thêm vào để kiểm soát thông báo khi tải trang
 */
function checkLoginStatus(showMessageOnLoad = true) {
    if (localStorage.getItem(IS_LOGGED_IN_KEY) === 'true') {
        // Nếu đã đăng nhập
        formBox.classList.add('hidden');
        logoutButton.classList.remove('hidden');
        
        // Chỉ hiện thông báo "Bạn đã đăng nhập" khi tải trang (hoặc gọi từ Đăng xuất),
        // tránh ghi đè thông báo "Đăng nhập thành công"
        if (showMessageOnLoad && messageBox.style.display !== 'block') {
             // Lấy tên người dùng (Nếu có) để thông báo cá nhân hóa hơn
             const accountString = localStorage.getItem(USER_ACCOUNT_KEY);
             const savedAccount = accountString ? JSON.parse(accountString) : {name: 'bạn'};
             showMessage(`Chào mừng trở lại, ${savedAccount.name}.`, 'success');
        }

    } else {
        // Nếu chưa đăng nhập
        formBox.classList.remove('hidden'); 
        logoutButton.classList.add('hidden');
        
        // Đảm bảo form đăng nhập được hiển thị mặc định
        switchForm(loginForm, signupForm);
    }
}


// 6. Xử lý Đăng Nhập
loginForm.addEventListener('submit', function(event) {
    event.preventDefault(); 

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    
    const accountString = localStorage.getItem(USER_ACCOUNT_KEY);

    if (!accountString) {
        showMessage('Không tìm thấy tài khoản. Vui lòng đăng ký trước.', 'error');
        return;
    }
    
    const savedAccount = JSON.parse(accountString);

    if (email === savedAccount.email && password === savedAccount.password) {
        
        localStorage.setItem(IS_LOGGED_IN_KEY, 'true'); 
        
        // Gửi thông báo thành công TRƯỚC
        showMessage(`Đăng nhập thành công! Chào mừng trở lại, ${savedAccount.name}.`, 'success');
        
        // Sau đó thay đổi trạng thái giao diện, không hiển thị thông báo "Bạn đã đăng nhập"
        // bằng cách truyền false vào tham số showMessageOnLoad
        checkLoginStatus(false); 

    } else {
        showMessage('Email hoặc mật khẩu không chính xác. Vui lòng thử lại.', 'error');
    }
});


// Lắng nghe sự kiện đăng xuất
logoutButton.addEventListener('click', () => {
    // Xóa trạng thái đăng nhập
    localStorage.removeItem(IS_LOGGED_IN_KEY);
    
    // Chuyển lại về form đăng nhập
    checkLoginStatus(); 
    showMessage('Bạn đã đăng xuất thành công.', 'success');
});

// ⭐️ Gọi hàm kiểm tra trạng thái khi trang vừa tải xong
document.addEventListener('DOMContentLoaded', checkLoginStatus);