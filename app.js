/**
 * TODO APPLICATION - WITH DATE MANAGEMENT
 * Code Standards: Clean Architecture, Single Responsibility, DRY principle.
 */

// --- 1. KHỎI TẠO TRẠNG THÁI ỨNG DỤNG (STATE) ---
let todos = JSON.parse(localStorage.getItem('vanilla_todos_v2')) || [];
// Trạng thái ngày hiện tại đang được chọn (mặc định: Hôm nay - YYYY-MM-DD)
let selectedDate = new Date().toISOString().split('T')[0];

// --- 2. TRUY VẤN CÁC PHẦN TỬ DOM ---
const dateSelectEl = document.getElementById('date-select');
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const totalCountEl = document.getElementById('total-count');
const completedCountEl = document.getElementById('completed-count');

// Thiết lập giá trị mặc định cho ô input date trên giao diện
dateSelectEl.value = selectedDate;

// --- 3. CÁC HÀM XỬ LÝ LOGIC DỮ LIỆU (BUSINESS LOGIC) ---

function saveToLocalStorage() {
    localStorage.setItem('vanilla_todos_v2', JSON.stringify(todos));
}

/**
 * Lấy ra danh sách các task thuộc ngày đang được chọn
 * @returns {Array} Danh sách công việc đã lọc
 */
function getFilteredTodos() {
    return todos.filter(todo => todo.date === selectedDate);
}

/**
 * Cập nhật bộ đếm số lượng dựa trên ngày đang được hiển thị
 */
function updateCounters() {
    const filteredTodos = getFilteredTodos();
    const total = filteredTodos.length;
    const completed = filteredTodos.filter(todo => todo.isCompleted).length;

    totalCountEl.textContent = `Total: ${total}`;
    completedCountEl.textContent = `Completed: ${completed}`;
}

/**
 * Thêm task mới vào ngày đang được chọn
 * @param {string} title Tên công việc
 */
function addTodo(title) {
    if (!title.trim()) return;

    const newTodo = {
        id: Date.now().toString(),
        title: title.trim(),
        isCompleted: false,
        date: selectedDate // Gán chính xác vào ngày đang chọn
    };

    todos.unshift(newTodo);
    saveToLocalStorage();
    render();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveToLocalStorage();
    render();
}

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

// --- 4. HÀM HIỂN THỊ GIAO DIỆN (RENDER FUNCTION) ---
function render() {
    todoList.innerHTML = '';
    const currentTasks = getFilteredTodos(); // Chỉ lấy các task của ngày đang chọn

    if (currentTasks.length === 0) {
        todoList.innerHTML =
            '<li style="text-align: center; color: #94a3b8; padding: 20px 0; font-size: 10px;">No tasks for this day!</li>';
        updateCounters();
        return;
    }

    currentTasks.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.isCompleted ? 'completed' : ''}`;

        // Phần bên trái: Checkbox và Text công việc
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

        // Phần bên phải: Các nút thao tác
        const actions = document.createElement('div');
        actions.className = 'todo-actions';

        const btnEdit = document.createElement('button');
        btnEdit.className = 'btn-edit';
        btnEdit.textContent = 'Edit';

        // Xử lý Inline Editing
        btnEdit.addEventListener('click', () => {
            if (!li.classList.contains('editing')) {
                li.classList.add('editing');

                const inputEdit = document.createElement('input');
                inputEdit.type = 'text';
                inputEdit.className = 'edit-input';
                inputEdit.value = todo.title;

                itemLeft.replaceChild(inputEdit, span);
                inputEdit.focus();

                const finishEditing = () => {
                    editTodo(todo.id, inputEdit.value);
                };

                inputEdit.addEventListener('blur', finishEditing);
                inputEdit.addEventListener('keydown', e => {
                    if (e.key === 'Enter') finishEditing();
                    if (e.key === 'Escape') render();
                });
            }
        });

        const btnDelete = document.createElement('button');
        btnDelete.className = 'btn-delete';
        btnDelete.textContent = 'Delete';
        btnDelete.addEventListener('click', () => deleteTodo(todo.id));

        actions.appendChild(btnEdit);
        actions.appendChild(btnDelete);

        li.appendChild(itemLeft);
        li.appendChild(actions);
        todoList.appendChild(li);
    });

    updateCounters();
}

// --- 5. LẮNG NGHE SỰ KIỆN (EVENT LISTENERS) ---

// Lắng nghe sự kiện thay đổi ngày trên bộ lọc lịch
dateSelectEl.addEventListener('change', e => {
    selectedDate = e.target.value;
    render(); // Render lại danh sách tương ứng với ngày mới chọn
});

// Lắng nghe sự kiện thêm công việc mới
todoForm.addEventListener('submit', e => {
    e.preventDefault();
    const title = todoInput.value;
    addTodo(title);
    todoInput.value = '';
});

// Khởi chạy ứng dụng lần đầu
render();
