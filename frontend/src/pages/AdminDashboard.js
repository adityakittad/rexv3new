import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('projects');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Projects state
  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    media_type: 'image',
    media_url: '',
    thumbnail_url: ''
  });
  const [editingProject, setEditingProject] = useState(null);
  
  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    client_name: '',
    review_text: '',
    rating: 5
  });
  const [editingReview, setEditingReview] = useState(null);
  
  // Site content state
  const [siteContent, setSiteContent] = useState({
    hero_title: '',
    hero_subtitle: '',
    about_text: ''
  });
  
  // Contact submissions state
  const [contactSubmissions, setContactSubmissions] = useState([]);

  useEffect(() => {
    verifyAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects();
      fetchReviews();
      fetchSiteContent();
      fetchContactSubmissions();
    }
  }, [isAuthenticated]);

  const verifyAuth = async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin-login');
      return;
    }

    try {
      await axios.get(`${API}/admin/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAuthenticated(true);
    } catch (error) {
      localStorage.removeItem('admin_token');
      navigate('/admin-login');
    }
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('admin_token');
    return { Authorization: `Bearer ${token}` };
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin-login');
  };

  // Project functions
  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await axios.put(`${API}/projects/${editingProject.id}`, projectForm, {
          headers: getAuthHeaders()
        });
        setEditingProject(null);
      } else {
        await axios.post(`${API}/projects`, projectForm, {
          headers: getAuthHeaders()
        });
      }
      setProjectForm({ title: '', description: '', media_type: 'image', media_url: '', thumbnail_url: '' });
      fetchProjects();
    } catch (error) {
      console.error('Error saving project:', error);
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      description: project.description,
      media_type: project.media_type,
      media_url: project.media_url,
      thumbnail_url: project.thumbnail_url || ''
    });
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await axios.delete(`${API}/projects/${id}`, {
          headers: getAuthHeaders()
        });
        fetchProjects();
      } catch (error) {
        console.error('Error deleting project:', error);
      }
    }
  };

  // Review functions
  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/reviews`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReview) {
        await axios.put(`${API}/reviews/${editingReview.id}`, reviewForm, {
          headers: getAuthHeaders()
        });
        setEditingReview(null);
      } else {
        await axios.post(`${API}/reviews`, reviewForm, {
          headers: getAuthHeaders()
        });
      }
      setReviewForm({ client_name: '', review_text: '', rating: 5 });
      fetchReviews();
    } catch (error) {
      console.error('Error saving review:', error);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({
      client_name: review.client_name,
      review_text: review.review_text,
      rating: review.rating
    });
  };

  const handleDeleteReview = async (id) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await axios.delete(`${API}/reviews/${id}`, {
          headers: getAuthHeaders()
        });
        fetchReviews();
      } catch (error) {
        console.error('Error deleting review:', error);
      }
    }
  };

  // Site content functions
  const fetchSiteContent = async () => {
    try {
      const response = await axios.get(`${API}/site-content`);
      setSiteContent(response.data);
    } catch (error) {
      console.error('Error fetching site content:', error);
    }
  };

  const handleSiteContentSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/site-content`, siteContent, {
        headers: getAuthHeaders()
      });
      alert('Site content updated successfully!');
    } catch (error) {
      console.error('Error updating site content:', error);
    }
  };

  // Contact submissions functions
  const fetchContactSubmissions = async () => {
    try {
      const response = await axios.get(`${API}/contact`, {
        headers: getAuthHeaders()
      });
      setContactSubmissions(response.data);
    } catch (error) {
      console.error('Error fetching contact submissions:', error);
    }
  };

  if (!isAuthenticated) {
    return <div className="loading" data-testid="admin-loading">Loading...</div>;
  }

  return (
    <div className="admin-dashboard" data-testid="admin-dashboard">
      <header className="admin-header">
        <h1 data-testid="admin-dashboard-title">Rexora Media - Admin Dashboard</h1>
        <button onClick={handleLogout} className="logout-button" data-testid="logout-button">Logout</button>
      </header>

      <div className="admin-content">
        <nav className="admin-tabs" data-testid="admin-tabs">
          <button 
            className={activeTab === 'projects' ? 'active' : ''} 
            onClick={() => setActiveTab('projects')}
            data-testid="tab-projects"
          >
            Projects
          </button>
          <button 
            className={activeTab === 'reviews' ? 'active' : ''} 
            onClick={() => setActiveTab('reviews')}
            data-testid="tab-reviews"
          >
            Reviews
          </button>
          <button 
            className={activeTab === 'content' ? 'active' : ''} 
            onClick={() => setActiveTab('content')}
            data-testid="tab-content"
          >
            Site Content
          </button>
          <button 
            className={activeTab === 'contact' ? 'active' : ''} 
            onClick={() => setActiveTab('contact')}
            data-testid="tab-contact"
          >
            Contact Submissions
          </button>
        </nav>

        <div className="admin-panel">
          {/* Projects Tab */}
          {activeTab === 'projects' && (
            <div className="tab-content" data-testid="projects-tab-content">
              <h2>Manage Projects</h2>
              <form onSubmit={handleProjectSubmit} className="admin-form" data-testid="project-form">
                <input
                  type="text"
                  placeholder="Project Title"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  required
                  data-testid="project-title-input"
                />
                <textarea
                  placeholder="Description"
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  required
                  data-testid="project-description-input"
                />
                <select
                  value={projectForm.media_type}
                  onChange={(e) => setProjectForm({ ...projectForm, media_type: e.target.value })}
                  data-testid="project-media-type-select"
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
                <input
                  type="url"
                  placeholder="Media URL"
                  value={projectForm.media_url}
                  onChange={(e) => setProjectForm({ ...projectForm, media_url: e.target.value })}
                  required
                  data-testid="project-media-url-input"
                />
                <input
                  type="url"
                  placeholder="Thumbnail URL (optional)"
                  value={projectForm.thumbnail_url}
                  onChange={(e) => setProjectForm({ ...projectForm, thumbnail_url: e.target.value })}
                  data-testid="project-thumbnail-url-input"
                />
                <button type="submit" data-testid="project-submit-button">
                  {editingProject ? 'Update Project' : 'Add Project'}
                </button>
                {editingProject && (
                  <button 
                    type="button" 
                    onClick={() => {
                      setEditingProject(null);
                      setProjectForm({ title: '', description: '', media_type: 'image', media_url: '', thumbnail_url: '' });
                    }}
                    data-testid="project-cancel-button"
                  >
                    Cancel
                  </button>
                )}
              </form>

              <div className="items-list" data-testid="projects-list">
                {projects.map((project) => (
                  <div key={project.id} className="item-card" data-testid={`project-item-${project.id}`}>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <p><strong>Type:</strong> {project.media_type}</p>
                    <div className="item-actions">
                      <button onClick={() => handleEditProject(project)} data-testid={`project-edit-${project.id}`}>Edit</button>
                      <button onClick={() => handleDeleteProject(project.id)} data-testid={`project-delete-${project.id}`}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="tab-content" data-testid="reviews-tab-content">
              <h2>Manage Reviews</h2>
              <form onSubmit={handleReviewSubmit} className="admin-form" data-testid="review-form">
                <input
                  type="text"
                  placeholder="Client Name"
                  value={reviewForm.client_name}
                  onChange={(e) => setReviewForm({ ...reviewForm, client_name: e.target.value })}
                  required
                  data-testid="review-client-name-input"
                />
                <textarea
                  placeholder="Review Text"
                  value={reviewForm.review_text}
                  onChange={(e) => setReviewForm({ ...reviewForm, review_text: e.target.value })}
                  required
                  data-testid="review-text-input"
                />
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}
                  data-testid="review-rating-select"
                >
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
                <button type="submit" data-testid="review-submit-button">
                  {editingReview ? 'Update Review' : 'Add Review'}
                </button>
                {editingReview && (
                  <button 
                    type="button" 
                    onClick={() => {
                      setEditingReview(null);
                      setReviewForm({ client_name: '', review_text: '', rating: 5 });
                    }}
                    data-testid="review-cancel-button"
                  >
                    Cancel
                  </button>
                )}
              </form>

              <div className="items-list" data-testid="reviews-list">
                {reviews.map((review) => (
                  <div key={review.id} className="item-card" data-testid={`review-item-${review.id}`}>
                    <h3>{review.client_name}</h3>
                    <p>{review.review_text}</p>
                    <p><strong>Rating:</strong> {'★'.repeat(review.rating)}</p>
                    <div className="item-actions">
                      <button onClick={() => handleEditReview(review)} data-testid={`review-edit-${review.id}`}>Edit</button>
                      <button onClick={() => handleDeleteReview(review.id)} data-testid={`review-delete-${review.id}`}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Site Content Tab */}
          {activeTab === 'content' && (
            <div className="tab-content" data-testid="content-tab-content">
              <h2>Edit Site Content</h2>
              <form onSubmit={handleSiteContentSubmit} className="admin-form" data-testid="site-content-form">
                <input
                  type="text"
                  placeholder="Hero Title"
                  value={siteContent.hero_title}
                  onChange={(e) => setSiteContent({ ...siteContent, hero_title: e.target.value })}
                  required
                  data-testid="hero-title-input"
                />
                <input
                  type="text"
                  placeholder="Hero Subtitle"
                  value={siteContent.hero_subtitle}
                  onChange={(e) => setSiteContent({ ...siteContent, hero_subtitle: e.target.value })}
                  required
                  data-testid="hero-subtitle-input"
                />
                <textarea
                  placeholder="About Text"
                  value={siteContent.about_text}
                  onChange={(e) => setSiteContent({ ...siteContent, about_text: e.target.value })}
                  required
                  rows="5"
                  data-testid="about-text-input"
                />
                <button type="submit" data-testid="site-content-submit-button">Update Content</button>
              </form>
            </div>
          )}

          {/* Contact Submissions Tab */}
          {activeTab === 'contact' && (
            <div className="tab-content" data-testid="contact-tab-content">
              <h2>Contact Submissions</h2>
              <div className="items-list" data-testid="contact-submissions-list">
                {contactSubmissions.length === 0 ? (
                  <p>No contact submissions yet.</p>
                ) : (
                  contactSubmissions.map((submission) => (
                    <div key={submission.id} className="item-card" data-testid={`contact-submission-${submission.id}`}>
                      <h3>{submission.name}</h3>
                      <p><strong>Email:</strong> {submission.email}</p>
                      <p><strong>Message:</strong> {submission.message}</p>
                      <p><strong>Submitted:</strong> {new Date(submission.created_at).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;