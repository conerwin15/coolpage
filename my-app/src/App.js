// src/App.js
import React, { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  Navigate,
} from 'react-router-dom';

import Login from './components/Login';
import Register from './components/Register';
import PostList from './components/PostList';
import PostListAdmin from './components/PostListAdmin';
import PostForm from './components/PostForm';
import ProfilePost from './components/ProfilePost';
import PostlistGuest from './components/PostlistGuest';

import Reallybot from './Logo/Reallybot.png'; // Adjust path if needed

function AppWrapper() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <MainApp />
      </div>
    </BrowserRouter>
  );
}

function MainApp() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState({});
  const [userLiked, setUserLiked] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('forumUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const refreshPosts = async () => {
    try {
      const res = await fetch('http://localhost/coolpage/my-app/backend/get_posts.php');
      const data = await res.json();
      if (data.success) setPosts(data.posts);
      else console.error('Backend error:', data.message);
    } catch (err) {
      console.error('Failed to load posts:', err);
    }
  };

  useEffect(() => {
    refreshPosts();
  }, []);

  useEffect(() => {
    if (user?.role === 'admin' && window.location.pathname === '/') {
      navigate('/admin');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user?.id) return;

    const fetchLikes = async () => {
      try {
        const res = await fetch(
          `http://localhost/coolpage/my-app/backend/get_likes.php?user_id=${user.id}`
        );
        const data = await res.json();
        if (data.success) {
          setLikes(data.total_likes || {});
          setUserLiked(data.user_liked || {});
        } else {
          console.warn('Failed to load like data');
        }
      } catch (err) {
        console.error('Error fetching likes:', err.message);
      }
    };

    fetchLikes();
  }, [user?.id, posts]);

  const handleLike = async (targetId, type = 'post') => {
    if (!user?.id) {
      alert('Please login to like');
      return;
    }
    const key = `${type}_${targetId}`;
    const liked = userLiked[key];
    const url = liked ? 'unlike.php' : 'like.php';

    try {
      const res = await fetch(`http://localhost/coolpage/my-app/backend/${url}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          user_id: user.id,
          target_id: targetId,
          target_type: type,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setLikes((prev) => ({
          ...prev,
          [key]: liked ? Math.max(0, (prev[key] || 1) - 1) : (prev[key] || 0) + 1,
        }));

        setUserLiked((prev) => ({
          ...prev,
          [key]: !liked,
        }));
      } else {
        if (!liked && data.message !== 'Already liked') {
          alert(data.message || 'Like failed');
        }
      }
    } catch (err) {
      console.error('Like/unlike request failed:', err.message);
      alert('Network error: ' + err.message);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('forumUser', JSON.stringify(userData));
    if (userData.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('forumUser');
    setUser(null);
    navigate('/');
  };

  return (
    <div style={{ flex: 1 }}>
      <Routes>
        <Route
          path="/"
          element={


            !user ? (
              <div style={styles.welcomeContainer}>
                <div style={styles.welcomeHeader}>
                  <img src={Reallybot} alt="Logo" style={styles.logoLarge} />
                  <h1 style={styles.welcomeTitle}>Welcome to COOL Community</h1>
                  <p style={styles.welcomeSubtitle}>
                    Connect. Share. Learn Together.
                  </p>
                </div>
                <div style={styles.loginSection}>
                  <Login onLogin={handleLogin} />
                </div>
              </div>
            ) : (
              <UserHome
                user={user}
                posts={posts}
                onRefresh={refreshPosts}
                onLike={handleLike}
                likes={likes}
                userLiked={userLiked}
                onLogout={handleLogout}
                navigateToProfile={() => navigate('/profile')}
              />
            )
          }
        />

        <Route
          path="/admin"
          element={
            user?.role === 'admin' ? (
              <AdminPanel
                user={user}
                posts={posts}
                onRefresh={refreshPosts}
                onLike={handleLike}
                likes={likes}
                userLiked={userLiked}
                onLogout={handleLogout}
                     navigateToProfile={() => navigate('/profile')}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
<Route
  path="/guest"
  element={
<div style={{ width: '100%', padding: '20px' }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
       
        backgroundColor: '#e0f3ff', // light blue background
        padding: '10px 20px',
        borderBottom: '5px solid #0077b6',
        borderRadius: '6px',
        marginBottom: '20px'
      }}> 
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src={Reallybot}
            alt="Really Lesson Logo"
            style={{ height: '50px', marginRight: '10px' }}
          />
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            <span style={{ color: '#f5a623' }}>COOL </span>
            <span style={{ color: '#0077b6' }}> COMMUNITY</span>
          </div>
        </div>

        <button
          onClick={() => window.location.href = '/'}
          style={{
            backgroundColor: '#0077b6',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Back to Login
        </button>
      </header>

      <PostlistGuest posts={posts} />
    </div>
  }
/>

        <Route
          path="/profile"
          element={

            
            user ? (
              <ProfilePage
                user={user}
                onLogout={handleLogout}
                navigateToHome={() => navigate('/')}
                onRefresh={refreshPosts}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route path="/register" element={<Register />} />
      </Routes>
    </div>
  );
}

function UserHome({
  user,
  posts,
  onRefresh,
  onLike,
  likes,
  userLiked,
  onLogout,
  navigateToProfile,
}) {
 return (
  <div style={{ width: '100%', margin: 0, padding: 0 }}>
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'lightblue',
        padding: '16px 24px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        width: '100%'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <img
          src={Reallybot}
          alt="Logo"
          style={{ height: 40, marginRight: 12 }}
        />
        <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#004d70' }}>
        
        </h2>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '1rem', color: '#004d70', fontWeight: 'bold' }}>
          <i className="fa fa-user" style={{ marginRight: 6 }}></i>
          {user.username}
        </span>
        <button
          onClick={navigateToProfile}
          style={{
            backgroundColor: 'white',
            color: '#0077b6',
            border: '1px solid #0077b6',
            padding: '8px 16px',
            borderRadius: 4,
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          <i className="fa fa-home" style={{ marginRight: 4 }}></i>
          My Profile
        </button>
        <button
          onClick={onLogout}
          style={{
            backgroundColor: 'white',
            color: '#0077b6',
            border: '1px solid #0077b6',
            padding: '8px 16px',
            borderRadius: 4,
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          <i className="fa fa-sign-out-alt" style={{ marginRight: 4 }}></i>
          Logout
        </button>
      </div>
    </header>

      <section style={styles.postFormSection}>
        <PostForm onSubmit={onRefresh} user={user} />
      </section>

      <section style={styles.postListSection}>
        <PostList
          posts={posts}
          user={user}
          likes={likes}
          userLiked={userLiked}
          onLike={onLike}
          onRefresh={onRefresh}
        />
      </section>
    </div>
  );
}

function AdminPanel({ user, posts, onRefresh, onLike, likes, userLiked, navigateToProfile, onLogout }) {
  return (
    <div style={{ width: '100%', margin: 0, padding: 0 }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#b3ddeb',
          padding: '16px 24px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src={Reallybot}
            alt="Logo"
            style={{ height: 40, marginRight: 12 }}
          />
          <div style={{ fontWeight: 'bold', fontSize: '1.3rem', color: '#004d70' }}>

          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1rem', color: '#003049', fontWeight: 'bold' }}>
            <i className="fa fa-user-shield" style={{ marginRight: 6 }}></i>
            {user.username}
          </span>
          <button
            onClick={navigateToProfile}
            style={{
              backgroundColor: '#0077cc',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 6,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            <i className="fa fa-home" style={{ marginRight: 4 }}></i>
            My Profile
          </button>
          <button
            onClick={onLogout}
            style={{
              backgroundColor: '#e63946',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 6,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            <i className="fa fa-sign-out-alt" style={{ marginRight: 4 }}></i>
            Logout
          </button>
        </div>
      </header>

      <main style={{ padding: '20px' }}>
        <section style={styles.postFormSection}>
          <PostForm onSubmit={onRefresh} user={user} />
        </section>

        <section>
          <PostListAdmin
            posts={posts}
            user={user}
            likes={likes}
            userLiked={userLiked}
            onLike={onLike}
            onRefresh={onRefresh}
          />
        </section>
      </main>
    </div>
  );
}

function ProfilePage({ user, posts, onLogout, navigateToHome, onRefresh }) {
  return (
    <div style={{ width: '100%', margin: 0, padding: 0 }}>
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#b3ddeb',
          padding: '16px 24px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src={Reallybot}
            alt="Logo"
            style={{ height: 40, marginRight: 12 }}
          />
          <div style={{ fontWeight: 'bold', fontSize: '1.3rem', color: '#004d70' }}>
       
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1rem', color: '#003049', fontWeight: 'bold' }}>
            <i className="fa fa-user" style={{ marginRight: 6 }}></i>
            {user.username}
          </span>
          <button style={{
              backgroundColor: '#0077cc',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 6,
              fontWeight: 'bold',
              cursor: 'pointer',
            }} 
            
            onClick={navigateToHome}>
            <i className="fa fa-home" style={{ marginRight: 4 }}></i>Home
          </button>
          <button  onClick={onLogout}
          
          style={{
              backgroundColor: '#e63946',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 6,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >



            <i className="fa fa-sign-out-alt" style={{ marginRight: 4 }}></i>Logout
          </button>
        </div>
      </header>

      {/* Post Form */}
      <section style={{ padding: '20px' }}>
        <PostForm onSubmit={onRefresh} user={user} />
      </section>

      {/* Profile Posts Section */}
      <section style={styles.profileSection}>
        <ProfilePost user={user} />
      </section>
    </div>
  );
}



const styles = {
  welcomeContainer: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: 'white',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeHeader: {
    marginBottom: 30,
  },
  logoLarge: {
    height: 80,
    marginBottom: 15,
  },
  welcomeTitle: {
    fontSize: '2.2rem',
    color: '#0077b6',
    margin: 0,
  },
  welcomeSubtitle: {
    fontSize: '1.1rem',
    color: '#555',
  },
  loginSection: {
    width: '100%',
    maxWidth: 400,
  },
  container: {
    maxWidth: '100%',
    margin: '20px auto',
    padding: '0 15px',

  },
  header: {
  maxWidth:'100%',                // Full viewport width
          // Sticks to the top
  top: 0,
  left: 0,
  zIndex: 1000,                  // Ensures it's on top
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '20px 30px',
  backgroundColor: 'lightblue', // Header background color
  width: '100%',                // Full width
         // Fixed position
  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', // Optional shadow
},
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
  },
  logoSmall: {
    height: 30,
  },
  rightHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  username: {
    color: '#0077b6',
    fontWeight: 700,
    fontSize: '1.1rem',
    display: 'flex',
    alignItems: 'center',
  },
  iconButton: {
    backgroundColor: '#0077b6',
    color: '#fff',
    border: 'none',
    padding: '6px 10px',
    borderRadius: 4,
    cursor: 'pointer',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    transition: 'background-color 0.3s',
  },
  postFormSection: {},
  postListSection: {},
  profileSection: {
    marginTop: 20,
  },
  adminContainer: {
    display: 'flex',
    minHeight: '50vh',
  },
  adminMain: {
    maxWidth: '100%',
    flex: 1,
    padding: '20px 30px',
  },
};

export default AppWrapper;
