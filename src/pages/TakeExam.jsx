import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function TakeExam() {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/exams/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      })
      .then((res) => setExam(res.data))
      .catch((err) => console.error(err));
  }, [id]);

  const handleChange = (qIndex, value) => {
    setAnswers({ ...answers, [qIndex]: value });
  };

  const handleSubmit = () => {
    const formattedAnswers = exam.questions.map((q, i) => ({
      questionId: q._id,
      answerText: answers[i] || "",
    }));

    axios
      .post(
        `http://localhost:5000/api/exams/${id}/submit`,
        { answers: formattedAnswers },
        { headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` } }
      )
      .then(() => alert("✅ Exam submitted successfully!"))
      .catch((err) => console.error(err));
  };

  if (!exam) return <p>Loading exam...</p>;

  return (
    <div>
      <h1>{exam.title}</h1>
      <p>Date: {new Date(exam.date).toLocaleDateString()}</p>
      <form onSubmit={(e) => e.preventDefault()}>
        {exam.questions.map((q, index) => (
          <div key={q._id}>
            <p>{q.text}</p>
            <input
              type="text"
              value={answers[index] || ""}
              onChange={(e) => handleChange(index, e.target.value)}
            />
          </div>
        ))}
        <button onClick={handleSubmit}>Submit Exam</button>
      </form>
    </div>
  );
}
