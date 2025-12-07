import React, { useState, useEffect } from "react";
import { FaPen, FaTrash } from "react-icons/fa";
const CommentSection = ({ userId, userName, role }) => {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null); // ID of the comment being edited
  const [editedContent, setEditedContent] = useState(""); // Content of the comment being edited

  // Fetch all comments
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/comments", {
          headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
        });
        if (response.ok) {
          const data = await response.json();
          setComments(data);
        }
      } catch (err) {
        console.error("Failed to fetch comments:", err);
      }
    };

    fetchComments();
  }, []);


const handleUpdate = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(`http://localhost:5000/api/comments/${editingCommentId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ content: editedContent }),
    });

    if (response.ok) {
      const updatedComment = await response.json();
      setComments((prev) =>
        prev.map((comment) =>
          comment._id === updatedComment._id ? updatedComment : comment
        )
      );
      setEditingCommentId(null);
      setEditedContent("");
    }
  } catch (err) {
    console.error("Failed to update comment:", err);
  }
};
const handleDelete = async (id) => {
  try {
    const response = await fetch(`http://localhost:5000/api/comments/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
    });

    if (response.ok) {
      setComments((prev) => prev.filter((comment) => comment._id !== id));
    }
  } catch (err) {
    console.error("Failed to delete comment:", err);
  }
};
  // Add a new comment
  const handleAddComment = async (e) => {
    e.preventDefault();

    const newComment = {
      userId,
      userName,
      content,
    };

    try {
      const response = await fetch("http://localhost:5000/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify(newComment),
      });

      if (response.ok) {
        const savedComment = await response.json();
        setComments((prev) => [savedComment, ...prev]);
        setContent(""); // Clear the input field
      }
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  return (
    <div className="bg-blue-900/40 p-4 rounded-lg mt-6">
      <h3 className="text-lg font-bold text-blue-100 mb-4">Comments</h3>

      {/* Comment Form */}
      <form onSubmit={handleAddComment} className="mb-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          className="w-full p-2 rounded bg-blue-800 text-white border border-blue-700 focus:ring-2 focus:ring-blue-400 outline-none mb-2"
          rows="3"
          required
        ></textarea>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
           
           
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-500 transition"
          >
            Add Comment
          </button>
        </div>
      </form>

   {/* Comment List */}
<ul className="space-y-4">
  {comments.map((comment) => (
    <li
      key={comment._id}
      className="bg-blue-800/50 p-4 rounded-lg shadow text-blue-100"
    >
      <p className="font-bold">{comment.userName}</p>

      {editingCommentId === comment._id ? (
        <form onSubmit={handleUpdate}>
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="w-full p-2 rounded bg-blue-800 text-white border border-blue-700 focus:ring-2 focus:ring-blue-400 outline-none mb-2"
            rows="3"
            required
          ></textarea>
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-500 transition"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditingCommentId(null)}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-sm text-blue-300">{comment.content}</p>
          <p className="text-xs text-blue-400 mt-2">
            {formatDate(comment.createdAt)}
          </p>

          {comment.userId === userId && (
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => {
                  setEditingCommentId(comment._id);
                  setEditedContent(comment.content);
                }}
                 className="text-blue-400 hover:text-blue-300 transition"
    title="Edit"
  >
    <i className="text-lg">
      <FaPen />
    </i>
  </button>
             <button
    onClick={() => handleDelete(comment._id)}
    className="text-red-400 hover:text-red-300 transition"
    title="Delete"
  >
    <i className="text-lg">
      <FaTrash />
    </i>
  </button>
            </div>
          )}
        </>
      )}
    </li>
  ))}
</ul>
    </div>
  );
};

export default CommentSection;