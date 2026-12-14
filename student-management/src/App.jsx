
import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [students, setStudents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('students')) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    year: ''
  });

  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('students', JSON.stringify(students));
  }, [students]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.department ||
      !form.year
    ) {
      setMessage('Please fill in all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setMessage('Please enter a valid email address.');
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      setMessage('Phone number must contain 10 digits.');
      return;
    }

    if (editId !== null) {
      setStudents(students.map((student) =>
        student.id === editId ? { ...form, id: editId } : student
      ));
      setMessage('Student updated successfully!');
      setEditId(null);
    } else {
      setStudents([...students, { ...form, id: Date.now() }]);
      setMessage('Student registered successfully!');
    }

    setForm({
      name: '',
      email: '',
      phone: '',
      department: '',
      year: ''
    });
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      phone: student.phone,
      department: student.department,
      year: student.year
    });
    setEditId(student.id);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(students.filter((student) => student.id !== id));
      setMessage('Student deleted successfully!');
    }
  };

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()) ||
    student.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <header className="header">
        <h1>Student Management System</h1>
        <p>Register, manage and track student records easily.</p>
      </header>

      <main className="container">
        <section className="card">
          <h2>{editId !== null ? 'Edit Student' : 'Student Registration'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <input
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
              />

              <input
                name="email"
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
              />

              <input
                name="phone"
                type="tel"
                placeholder="10-digit Phone Number"
                value={form.phone}
                onChange={handleChange}
              />

              <select
                name="department"
                value={form.department}
                onChange={handleChange}
              >
                <option value="">Select Department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Cyber Security">Cyber Security</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
              </select>

              <select
                name="year"
                value={form.year}
                onChange={handleChange}
              >
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <button type="submit" className="primary-btn">
              {editId !== null ? 'Update Student' : 'Register Student'}
            </button>

            {editId !== null && (
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setEditId(null);
                  setForm({
                    name: '',
                    email: '',
                    phone: '',
                    department: '',
                    year: ''
                  });
                }}
              >
                Cancel
              </button>
            )}

            {message && <p className="message">{message}</p>}
          </form>
        </section>

        <section className="card">
          <h2>Student Records ({students.length})</h2>

          <input
            className="search"
            placeholder="Search by student name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td>{student.department}</td>
                      <td>{student.year}</td>
                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty">
                      No student records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
