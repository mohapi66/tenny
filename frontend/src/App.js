// frontend/src/App.js
import FeedbackForm from './FeedbackForm';

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Main content */}
      <div className="flex-grow-1">
        <FeedbackForm />
      </div>

      {/* Footer */}
      <footer className="bg-primary text-white text-center py-3 mt-auto">
        &copy; {new Date().getFullYear()} Student Feedback App. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
