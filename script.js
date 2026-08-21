class SchoolAttendanceSystem {
    constructor() {
        this.students = [];
        this.attendanceHistory = [];
        this.loadData();
        this.initEventListeners();
        this.render();
    }

    loadData() {
        // Carregar dados do localStorage
        const savedStudents = localStorage.getItem('students');
        const savedHistory = localStorage.getItem('attendanceHistory');
        
        if (savedStudents) {
            this.students = JSON.parse(savedStudents);
        } else {
            // Dados de exemplo
            this.students = [
                { id: 1, name: 'João Silva', isDesistent: false, isPresent: false },
                { id: 2, name: 'Maria Santos', isDesistent: false, isPresent: false },
                { id: 3, name: 'Pedro Costa', isDesistent: true, isPresent: false },
                { id: 4, name: 'Ana Oliveira', isDesistent: false, isPresent: false },
                { id: 5, name: 'Carlos Lima', isDesistent: false, isPresent: false }
            ];
        }
        
        if (savedHistory) {
            this.attendanceHistory = JSON.parse(savedHistory);
        }
    }

    saveData() {
        localStorage.setItem('students', JSON.stringify(this.students));
        localStorage.setItem('attendanceHistory', JSON.stringify(this.attendanceHistory));
    }

    initEventListeners() {
        document.getElementById('addStudentBtn').addEventListener('click', () => this.addStudent());
        document.getElementById('markAllPresent').addEventListener('click', () => this.markAllPresent());
        document.getElementById('markAllAbsent').addEventListener('click', () => this.markAllAbsent());
        document.getElementById('resetAttendance').addEventListener('click', () => this.resetAttendance());
        
        // Enter key para adicionar aluno
        document.getElementById('studentName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addStudent();
        });
    }

    addStudent() {
        const nameInput = document.getElementById('studentName');
        const name = nameInput.value.trim();
        const isDesistent = document.getElementById('isDesistent').checked;

        if (!name) {
            alert('Por favor, digite o nome do aluno.');
            return;
        }

        const newStudent = {
            id: Date.now(),
            name: name,
            isDesistent: isDesistent,
            isPresent: false
        };

        this.students.push(newStudent);
        nameInput.value = '';
        document.getElementById('isDesistent').checked = false;
        this.saveData();
        this.render();
    }

    toggleDesistent(studentId) {
        const student = this.students.find(s => s.id === studentId);
        if (student) {
            student.isDesistent = !student.isDesistent;
            if (student.isDesistent) {
                student.isPresent = false;
            }
            this.saveData();
            this.render();
        }
    }

    togglePresence(studentId) {
        const student = this.students.find(s => s.id === studentId);
        if (student && !student.isDesistent) {
            student.isPresent = !student.isPresent;
            this.saveData();
            this.render();
        }
    }

    markAllPresent() {
        this.students.forEach(student => {
            if (!student.isDesistent) {
                student.isPresent = true;
            }
        });
        this.saveData();
        this.render();
    }

    markAllAbsent() {
        this.students.forEach(student => {
            if (!student.isDesistent) {
                student.isPresent = false;
            }
        });
        this.saveData();
        this.render();
    }

    resetAttendance() {
        if (confirm('Tem certeza que deseja resetar todas as presenças?')) {
            this.students.forEach(student => {
                student.isPresent = false;
            });
            this.saveData();
            this.render();
        }
    }

    saveAttendance() {
        const activeStudents = this.students.filter(s => !s.isDesistent);
        const presentStudents = activeStudents.filter(s => s.isPresent);
        const frequency = activeStudents.length > 0 
            ? Math.round((presentStudents.length / activeStudents.length) * 100) 
            : 0;

        const record = {
            date: new Date().toLocaleDateString('pt-BR'),
            total: activeStudents.length,
            present: presentStudents.length,
            absent: activeStudents.length - presentStudents.length,
            frequency: frequency
        };

        this.attendanceHistory.unshift(record);
        if (this.attendanceHistory.length > 30) {
            this.attendanceHistory.pop();
        }

        this.saveData();
        this.render();
    }

    removeStudent(studentId) {
        if (confirm('Tem certeza que deseja remover este aluno?')) {
            this.students = this.students.filter(s => s.id !== studentId);
            this.saveData();
            this.render();
        }
    }

    render() {
        this.renderStats();
        this.renderStudentList();
        this.renderHistory();
    }

    renderStats() {
        const total = this.students.length;
        const active = this.students.filter(s => !s.isDesistent).length;
        const desistent = this.students.filter(s => s.isDesistent).length;
        const present = this.students.filter(s => s.isPresent && !s.isDesistent).length;
        const frequency = active > 0 ? Math.round((present / active) * 100) : 0;

        document.getElementById('totalStudents').textContent = total;
        document.getElementById('activeStudents').textContent = active;
        document.getElementById('desistentStudents').textContent = desistent;
        document.getElementById('classFrequency').textContent = `${frequency}%`;
    }

    renderStudentList() {
        const list = document.getElementById('studentList');
        
        if (this.students.length === 0) {
            list.innerHTML = '<p class="empty-message">Nenhum aluno cadastrado.</p>';
            return;
        }

        list.innerHTML = this.students.map(student => {
            const statusClass = student.isDesistent ? 'status-desistent' : 'status-active';
            const statusText = student.isDesistent ? '❌ Desistente' : '✅ Ativo';
            const presenceStatus = student.isPresent ? 'Presente' : 'Ausente';
            const presenceClass = student.isPresent ? 'status-present' : 'status-absent';

            return `
                <div class="student-item">
                    <div class="student-info">
                        <span class="student-name">${student.name}</span>
                        <span class="student-status ${statusClass}">${statusText}</span>
                        ${!student.isDesistent ? `<span class="student-status ${presenceClass}">${presenceStatus}</span>` : ''}
                    </div>
                    <div class="student-actions">
                        ${!student.isDesistent ? `
                            <button class="action-btn btn-present" onclick="app.togglePresence(${student.id})">
                                ${student.isPresent ? '❌ Marcar Ausente' : '✅ Marcar Presente'}
                            </button>
                        ` : ''}
                        <button class="action-btn btn-toggle-desistent" onclick="app.toggleDesistent(${student.id})">
                            ${student.isDesistent ? '🔁 Reativar' : '🚫 Desistente'}
                        </button>
                        <button class="action-btn btn-remove" onclick="app.removeStudent(${student.id})">
                            🗑️ Remover
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderHistory() {
        const container = document.getElementById('historyContainer');
        
        if (this.attendanceHistory.length === 0) {
            container.innerHTML = '<p class="empty-message">Nenhuma chamada registrada ainda.</p>';
            return;
        }

        container.innerHTML = this.attendanceHistory.map(record => {
            const color = record.frequency >= 70 ? '#48bb78' : record.frequency >= 50 ? '#ed8936' : '#fc8181';
            return `
                <div class="history-item">
                    <span class="history-date">📅 ${record.date}</span>
                    <div class="history-stats">
                        <span class="history-stat">👥 ${record.total} alunos</span>
                        <span class="history-stat">✅ ${record.present} presentes</span>
                        <span class="history-stat">❌ ${record.absent} ausentes</span>
                        <span class="history-stat" style="color: ${color}; font-weight: bold;">
                            ${record.frequency}% frequência
                        </span>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Instanciar a aplicação
const app = new SchoolAttendanceSystem();

// Salvar frequência automaticamente a cada minuto
setInterval(() => {
    app.saveAttendance();
}, 60000);

// Salvar frequência quando a página for fechada
window.addEventListener('beforeunload', () => {
    app.saveAttendance();
});