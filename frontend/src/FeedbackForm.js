// frontend/src/FeedbackForm.js
import React, { useState, useEffect } from "react";
import axios from "axios";

function FeedbackForm() {
  const [studentName, setStudentName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [comments, setComments] = useState("");
  const [rating, setRating] = useState("");
  const [feedbackList, setFeedbackList] = useState([]);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(function() {
    fetchFeedback();
  }, []);

  const fetchFeedback = function() {
    axios.get("http://localhost:5000/feedback")
      .then(function(res) { 
        setFeedbackList(res.data); 
      })
      .catch(function() { 
        alert("Failed to load feedback"); 
      });
  };

  const validate = function() {
    const newErrors = {};
    if (!studentName.trim()) newErrors.studentName = "Required";
    if (!courseCode.trim()) newErrors.courseCode = "Required";
    if (!comments.trim()) newErrors.comments = "Required";
    if (!rating || rating < 1 || rating > 5) newErrors.rating = "Must be 1-5";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = function(e) {
    e.preventDefault();
    if (!validate()) return;

    axios.post("http://localhost:5000/feedback", {
      studentName: studentName,
      courseCode: courseCode,
      comments: comments,
      rating: parseInt(rating)
    })
    .then(function() {
      setStudentName("");
      setCourseCode("");
      setComments("");
      setRating("");
      setErrors({});
      fetchFeedback();
      setActiveTab("dashboard");
    })
    .catch(function() { 
      alert("Submission failed"); 
    });
  };

  const deleteFeedback = function(id) {
    if (!window.confirm("Delete this feedback?")) return;

    axios.delete("http://localhost:5000/feedback/" + id)
      .then(function() {
        fetchFeedback();
        alert("Deleted successfully!");
      })
      .catch(function(err) {
        console.error("Delete error:", err.response ? err.response.data : err.message);
        alert("Delete failed: " + (err.response && err.response.data ? err.response.data.error : "Server error"));
      });
  };

  // Calculate dashboard statistics
  const totalFeedback = feedbackList.length;
  const averageRating = totalFeedback > 0 
    ? (feedbackList.reduce(function(sum, f) { return sum + f.rating; }, 0) / totalFeedback).toFixed(1)
    : 0;
  
  const positiveFeedback = feedbackList.filter(function(f) { return f.rating >= 4; }).length;
  const negativeFeedback = feedbackList.filter(function(f) { return f.rating <= 2; }).length;

  // Navigation Bar
  const navBar = React.createElement("nav", { className: "navbar navbar-dark bg-dark mb-4" },
    React.createElement("div", { className: "container" },
      React.createElement("span", { className: "navbar-brand fw-bold fs-3" }, "Student Feedback System"),
      React.createElement("div", { className: "navbar-nav flex-row" },
        React.createElement("button", {
          className: "nav-link btn btn-outline-light me-2 " + (activeTab === "form" ? "active" : ""),
          onClick: function() { setActiveTab("form"); }
        }, "Submit Feedback"),
        React.createElement("button", {
          className: "nav-link btn btn-outline-light " + (activeTab === "dashboard" ? "active" : ""),
          onClick: function() { setActiveTab("dashboard"); }
        }, "Dashboard")
      )
    )
  );

  // Form Tab Content
  const formContent = React.createElement("div", { className: "card border-0 shadow-sm" },
    React.createElement("div", { className: "card-body p-4" },
      React.createElement("h3", { className: "card-title mb-4 text-dark" }, "Submit New Feedback"),
      React.createElement("form", { onSubmit: handleSubmit },
        React.createElement("div", { className: "mb-3" },
          React.createElement("label", { className: "form-label fw-semibold" }, "Student Name"),
          React.createElement("input", {
            type: "text",
            className: "form-control " + (errors.studentName ? 'is-invalid' : ''),
            placeholder: "Enter your full name",
            value: studentName,
            onChange: function(e) { setStudentName(e.target.value); }
          }),
          errors.studentName && React.createElement("div", { className: "invalid-feedback" }, errors.studentName)
        ),

        React.createElement("div", { className: "mb-3" },
          React.createElement("label", { className: "form-label fw-semibold" }, "Course Code"),
          React.createElement("input", {
            type: "text",
            className: "form-control " + (errors.courseCode ? 'is-invalid' : ''),
            placeholder: "e.g., BIWA2110",
            value: courseCode,
            onChange: function(e) { setCourseCode(e.target.value); }
          }),
          errors.courseCode && React.createElement("div", { className: "invalid-feedback" }, errors.courseCode)
        ),

        React.createElement("div", { className: "mb-3" },
          React.createElement("label", { className: "form-label fw-semibold" }, "Comments"),
          React.createElement("textarea", {
            className: "form-control " + (errors.comments ? 'is-invalid' : ''),
            rows: "4",
            placeholder: "Share your feedback...",
            value: comments,
            onChange: function(e) { setComments(e.target.value); }
          }),
          errors.comments && React.createElement("div", { className: "invalid-feedback" }, errors.comments)
        ),

        React.createElement("div", { className: "mb-4" },
          React.createElement("label", { className: "form-label fw-semibold" }, "Rating"),
          React.createElement("input", {
            type: "number",
            min: "1",
            max: "5",
            className: "form-control " + (errors.rating ? 'is-invalid' : ''),
            placeholder: "Enter rating (1-5)",
            value: rating,
            onChange: function(e) { setRating(e.target.value); }
          }),
          errors.rating && React.createElement("div", { className: "invalid-feedback" }, errors.rating)
        ),

        React.createElement("button", { type: "submit", className: "btn btn-primary btn-lg w-100 py-2" }, "Submit Feedback")
      )
    )
  );

  // Dashboard Tab Content - Shows both summary and list
  const dashboardContent = React.createElement("div", {},
    // Summary Statistics
    React.createElement("div", { className: "card border-0 shadow-sm mb-4" },
      React.createElement("div", { className: "card-header bg-white border-0 py-3" },
        React.createElement("h3", { className: "card-title mb-0 text-dark fw-bold" }, "Feedback Overview")
      ),
      React.createElement("div", { className: "card-body p-4" },
        React.createElement("div", { className: "row g-3" },
          React.createElement("div", { className: "col-md-3" },
            React.createElement("div", { className: "card bg-light border-0 h-100" },
              React.createElement("div", { className: "card-body text-center p-3" },
                React.createElement("h2", { className: "text-primary fw-bold mb-1" }, totalFeedback),
                React.createElement("p", { className: "text-muted mb-0 small" }, "Total Submissions")
              )
            )
          ),
          React.createElement("div", { className: "col-md-3" },
            React.createElement("div", { className: "card bg-light border-0 h-100" },
              React.createElement("div", { className: "card-body text-center p-3" },
                React.createElement("h2", { className: "text-info fw-bold mb-1" }, averageRating),
                React.createElement("p", { className: "text-muted mb-0 small" }, "Avg Rating")
              )
            )
          ),
          React.createElement("div", { className: "col-md-3" },
            React.createElement("div", { className: "card bg-light border-0 h-100" },
              React.createElement("div", { className: "card-body text-center p-3" },
                React.createElement("h2", { className: "text-success fw-bold mb-1" }, positiveFeedback),
                React.createElement("p", { className: "text-muted mb-0 small" }, "Positive (4-5★)")
              )
            )
          ),
          React.createElement("div", { className: "col-md-3" },
            React.createElement("div", { className: "card bg-light border-0 h-100" },
              React.createElement("div", { className: "card-body text-center p-3" },
                React.createElement("h2", { className: "text-danger fw-bold mb-1" }, negativeFeedback),
                React.createElement("p", { className: "text-muted mb-0 small" }, "Needs Improvement")
              )
            )
          )
        )
      )
    ),

    // All Feedback List
    React.createElement("div", { className: "card border-0 shadow-sm" },
      React.createElement("div", { className: "card-header bg-white border-0 py-3" },
        React.createElement("h3", { className: "card-title mb-0 text-dark fw-bold" }, "All Feedback Entries")
      ),
      React.createElement("div", { className: "card-body p-0" },
        feedbackList.length === 0 ? 
          React.createElement("div", { className: "text-center py-5" },
            React.createElement("div", { className: "text-muted mb-2" }, "No feedback submissions yet"),
            React.createElement("small", { className: "text-muted" }, "Be the first to share your feedback!")
          ) :
          React.createElement("div", { className: "table-responsive" },
            React.createElement("table", { className: "table table-hover align-middle mb-0" },
              React.createElement("thead", { className: "table-light" },
                React.createElement("tr", {},
                  React.createElement("th", { className: "ps-4" }, "Student"),
                  React.createElement("th", {}, "Course"),
                  React.createElement("th", {}, "Feedback"),
                  React.createElement("th", { className: "text-center" }, "Rating"),
                  React.createElement("th", { className: "text-center pe-4" }, "Actions")
                )
              ),
              React.createElement("tbody", {},
                feedbackList.map(function(f) {
                  return React.createElement("tr", { key: f.id, className: "border-top" },
                    React.createElement("td", { className: "ps-4" }, 
                      React.createElement("strong", { className: "text-dark" }, f.studentName)
                    ),
                    React.createElement("td", {},
                      React.createElement("code", { className: "text-primary" }, f.courseCode)
                    ),
                    React.createElement("td", { className: "text-muted" }, f.comments),
                    React.createElement("td", { className: "text-center" },
                      React.createElement("span", { 
                        className: "badge rounded-pill px-3 py-2 " + 
                          (f.rating >= 4 ? 'bg-success' : f.rating >= 3 ? 'bg-warning' : 'bg-danger')
                      }, f.rating + " / 5")
                    ),
                    React.createElement("td", { className: "text-center pe-4" },
                      React.createElement("button", { 
                        onClick: function() { deleteFeedback(f.id); },
                        className: "btn btn-outline-danger btn-sm"
                      }, "Remove")
                    )
                  );
                })
              )
            )
          )
      )
    )
  );

  // Main container with navigation
  return React.createElement("div", { className: "container-fluid p-0 bg-light", style: { minHeight: '100vh' } },
    navBar,
    React.createElement("div", { className: "container py-4" },
      activeTab === "form" && formContent,
      activeTab === "dashboard" && dashboardContent
    )
  );
}

export default FeedbackForm;