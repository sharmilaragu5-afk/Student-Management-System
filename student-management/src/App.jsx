
import { useEffect, useState } from 'react';
import API from './api';
import './App.css';

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    course: '',
    age: ''
  });
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');

  // Fetch students from MySQL API
  const fetchStudents = async () => {
    try {
      const response = await API.get('/students');
      setStudents(response.data);
    } catch (error) {
      setMessage('Unable to load students. Check backend server.');
      console.error(error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({ name: '', email: '', course: '', age: '' });
    setEditId(null);
  };

  // Register or update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() ||
        !form.course.trim() || !form.age) {
      setMessage('Please fill in all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setMessage('Please enter a valid email address.');
      return;
    }

    if (!Number.isInteger(Number(form.age)) || Number(form.age) < 1) {
      setMessage('Please enter a valid age.');
      return;
    }

    const studentData = {
      name: form.name.trim(),
      email: form.email.trim(),
      course: form.course.trim(),
      age: Number(form.age)
    };

    try {
      if (editId !== null) {
        await API.put(`/students/${editId}`, studentData);
        setMessage('Student updated successfully!');
      } else {
        await API.post('/students', studentData);
        setMessage('Student registered successfully!');
      }

      resetForm();
      await fetchStudents();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Operation failed. Check your data.');
      console.error(error);
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      age: String(student.age)
    });
    setEditId(student.id);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete student
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await API.delete(`/students/${id}`);
        setMessage('Student deleted successfully!');
        await fetchStudents();
      } catch (error) {
        setMessage('Unable to delete student.');
        console.error(error);
      }
    }
  };

  // Search students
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
                name="course"
                placeholder="Course"
                value={form.course}
                onChange={handleChange}
              />

              <input
                name="age"
                type="number"
                min="1"
                placeholder="Age"
                value={form.age}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="primary-btn">
              {editId !== null ? 'Update Student' : 'Register Student'}
            </button>

            {editId !== null && (
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  resetForm();
                  setMessage('');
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
                  <th>Course</th>
                  <th>Age</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.course}</td>
                      <td>{student.age}</td>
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
                    <td colSpan="5" className="empty">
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
