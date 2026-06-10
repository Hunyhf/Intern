// --- 1. KHỞI TẠO TRẠNG THÁI ỨNG DỤNG (STATE) ---
// Thử lấy dữ liệu cũ từ localStorage, nếu không có thì mặc định là mảng rỗng
let todos = JSON.parse(localStorage.getItem('vanilla_todos')) || [];

// --- 2. TRUY VẤN CÁC PHẦN TỬ DOM THƯỜNG XUYÊN DÙNG ---
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const totalCountEl = document.getElementById('total-count');
const completedCountEl = document.getElementById('completed-count');

// --- 3. CÁC HÀM XỬ LÝ LOGIC (LOGIC FUNCTIONS) ---

// Lưu trạng thái hiện tại vào localStorage
function saveToLocalStorage() {
    localStorage.setItem('vanilla_todos', JSON.stringify(todos));
}

// Cập nhật bộ đếm số lượng ở chân trang
function updateCounters() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.isCompleted).length;

    totalCountEl.textContent = `Tổng số: ${total}`;
    completedCountEl.textContent = `Hoàn thành: ${completed}`;
}

// Hàm Thêm Task Mới
function addTodo(title) {
    const newTodo = {
        id: Date.now().toString(), // Tạo ID duy nhất bằng timestamp
        title: title.trim(),
        isCompleted: false
    };

    todos.unshift(newTodo); // Đưa task mới lên đầu mảng
    saveToLocalStorage();
    render();
}

// Hàm Xóa Task
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveToLocalStorage();
    render();
}

// Hàm Đổi Trạng Thái Hoàn Thành (Toggle)
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, isCompleted: !todo.isCompleted };
        }
        return todo;
    });
    saveToLocalStorage();
    render();
}

// Hàm Sửa Nội Dung Chữ
function editTodo(id, newTitle) {
    if (!newTitle.trim()) return;
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, title: newTitle.trim() };
        }
        return todo;
    });
    saveToLocalStorage();
    render();
}

// --- 4. HÀM HIỂN THỊ (RENDER FUNCTION) ---
// Hàm này có nhiệm vụ đọc mảng `todos` và vẽ giao diện HTML tương ứng
function render() {
    todoList.innerHTML = ''; // Xóa sạch danh sách cũ trước khi vẽ mới

    if (todos.length === 0) {
        todoList.innerHTML =
            '<li style="text-align: center; color: #94a3b8; padding: 20px 0;">Chưa có nhiệm vụ nào!</li>';
        updateCounters();
        return;
    }

    todos.forEach(todo => {
        // Tạo thẻ li bọc ngoài
        const li = document.createElement('li');
        li.className = `todo-item ${todo.isCompleted ? 'completed' : ''}`;

        // Tạo phần bên trái (Checkbox + Text)
        const itemLeft = document.createElement('div');
        itemLeft.className = 'todo-item-left';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = todo.isCompleted;
        checkbox.addEventListener('change', () => toggleTodo(todo.id));

        const span = document.createElement('span');
        span.className = 'todo-text';
        span.textContent = todo.title;

        itemLeft.appendChild(checkbox);
        itemLeft.appendChild(span);

        // Tạo phần bên phải (Cụm nút bấm)
        const actions = document.createElement('div');
        actions.className = 'todo-actions';

        const btnEdit = document.createElement('button');
        btnEdit.className = 'btn-edit';
        btnEdit.textContent = 'Sửa';

        // Logic khi bấm nút Sửa (Chuyển đổi span thành ô input)
        btnEdit.addEventListener('click', () => {
            // Nếu đang hiển thị text thường thì chuyển thành ô nhập dữ liệu
            if (!li.classList.contains('editing')) {
                li.classList.add('editing');

                const inputEdit = document.createElement('input');
                inputEdit.type = 'text';
                inputEdit.className = 'edit-input';
                inputEdit.value = todo.title;

                // Thay thế text cũ bằng ô input này
                itemLeft.replaceChild(inputEdit, span);
                inputEdit.focus();

                // Hàm xử lý khi hoàn tất sửa (bấm Enter hoặc click ra ngoài)
                const finishEditing = () => {
                    editTodo(todo.id, inputEdit.value);
                };

                inputEdit.addEventListener('blur', finishEditing);
                inputEdit.addEventListener('keydown', e => {
                    if (e.key === 'Enter') finishEditing();
                    if (e.key === 'Escape') render(); // Hủy, vẽ lại như cũ
                });
            }
        });

        const btnDelete = document.createElement('button');
        btnDelete.className = 'btn-delete';
        btnDelete.textContent = 'Xóa';
        btnDelete.addEventListener('click', () => deleteTodo(todo.id));

        actions.appendChild(btnEdit);
        actions.appendChild(btnDelete);

        // Ghép các cụm lại vào thẻ li
        li.appendChild(itemLeft);
        li.appendChild(actions);

        // Đẩy li vào ul trên giao diện
        todoList.appendChild(li);
    });

    updateCounters();
}

// --- 5. LẮNG NGHE SỰ KIỆN KHỞI TẠO (EVENT LISTENERS) ---
todoForm.addEventListener('submit', e => {
    e.preventDefault(); // Ngăn trình duyệt load lại trang khi submit form
    const title = todoInput.value;
    addTodo(title);
    todoInput.value = ''; // Xóa sạch ô nhập sau khi thêm
});

// Chạy hàm render lần đầu tiên khi trang web vừa tải xong
render();
