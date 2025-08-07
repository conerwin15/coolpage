import React, { useState, useEffect,useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import LikeButtons from './icon/LikeButton';
import UnLikeButtons from './icon/unlikebutton';
import ShareButton from './icon/shareicome';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

import Slider from 'react-slick';

const PostDetail = ({ user, posts,onRefresh,onReply  }) => {
const [showAllImages, setShowAllImages] = useState({}); // key by reply.id
const [replyMedia, setReplyMedia] = useState([]); // ✅ must be an array
  const { id } = useParams();
  const [visibleCount, setVisibleCount] = useState(5);
  const scrollRef = useRef(null);
    const [loading, setLoading] = useState({});
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [likes, setLikes] = useState(0);
  const [userLiked, setUserLiked] = useState(false);
  const [replies, setReplies] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [loadingReply, setLoadingReply] = useState(false);
const [popupPhoto, setPopupPhoto] = useState(null);
  const [showFullContent, setShowFullContent] = useState(false);
const [expandedPostId, setExpandedPostId] = useState(null);
  const closePopup = () => setPopupPhoto(null);
const toggleContent = () => setShowFullContent(prev => !prev);



const Arrow = ({ onClick, direction }) => (
  <div
    onClick={onClick}
    style={{
      position: 'absolute',
      top: '50%',
      [direction]: 15,
      transform: 'translateY(-50%)',
      zIndex: 2,
      backgroundColor: '#fff',
      border: '2px solid #ccc',
      borderRadius: '50%',
      width: 36,
      height: 36,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
      cursor: 'pointer',
    }}
  >
  {direction === 'left' ? <FaChevronLeft size={16} /> : <FaChevronRight size={16} />}
  </div>
);
  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setReplyMedia((prev) => [...prev, ...files]);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setReplyMedia((prev) => [...prev, ...files]);
  };

 
const sliderSettings = {
  dots: true,
  infinite: false,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  arrows: true,
  prevArrow: <Arrow direction="left" />,
  nextArrow: <Arrow direction="right" />,
};
// Utility to truncate by word
const getShortContent = (text, wordLimit = 100) => {
  const words = text.split(/\s+/);
  return words.length > wordLimit
    ? words.slice(0, wordLimit).join(' ') + '...'
    : text;
};
const removeFile = (index) => {
    setReplyMedia((prev) => prev.filter((_, i) => i !== index));
  };


useEffect(() => {
 
}, []);

 useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    

    const fetchPost = async () => {
      try {
        const response = await fetch(`http://localhost/coolpage/my-app/backend/get_posts.php?post_id=${id}`, { signal });
        const data = await response.json();

        if (data.success && Array.isArray(data.posts)) {
          const matchedPost = data.posts.find((p) => p.id.toString() === id);
          if (matchedPost) {
            setPost(matchedPost);
            setReplies(matchedPost.replies || []);
          } else {
            console.warn(`Post with id ${id} not found.`);
            navigate('/');
          }
        } else {
          console.warn('Invalid response format or no posts found.');
          navigate('/');
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Fetch error:', err.message);
          navigate('/');
        }
      }
    };

    fetchPost();

    return () => controller.abort();
  }, [id, navigate]);

  
  useEffect(() => {
    if (!user?.id || !post?.id) return;

    const fetchLikes = async () => {
      try {
        const res = await fetch(`http://localhost/coolpage/my-app/backend/get_likes.php?user_id=${user.id}`);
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
  }, [user?.id, post?.id]);

const handleLike = async (targetId, type = 'post') => {
  const key = `${type}_${targetId}`;
  const liked = userLiked[key]; // is it already liked?
  const url = liked ? 'unlike.php' : 'like.php';

  try {
    const res = await fetch(`http://localhost/coolpage/my-app/backend/${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        user_id: user.id,
        target_id: targetId,
        target_type: type,
      }),
    });

    const data = await res.json();

    if (data.success) {
      // ✅ Update like count
      setLikes((prev) => ({
        ...prev,
        [key]: liked ? Math.max(0, (prev[key] || 1) - 1) : (prev[key] || 0) + 1,
      }));

      // ✅ Toggle userLiked state
      setUserLiked((prev) => ({
        ...prev,
        [key]: !liked,
      }));
    } else {
      // ✅ Silently ignore 'Already liked'
      if (!liked && data.message !== 'Already liked') {
        alert(data.message || 'Like failed');
      }
    }
  } catch (err) {
    console.error('Like/unlike request failed:', err.message);
    alert('Network error: ' + err.message);
  }
};


  const isImage = (filePath) => /\.(jpg|jpeg|png|gif|webp)$/i.test(filePath);
  const isVideo = (filePath) => /\.(mp4|webm|ogg)$/i.test(filePath);



  const submitReply = async () => {
  if (!replyText && replyMedia.length === 0) return;

  setLoadingReply((prev) => ({ ...prev, [user]: true }));

  const formData = new FormData();
  formData.append('text', replyText);
  formData.append('user_id', user.id);
  formData.append('post_id', post.id);
(replyMedia || []).forEach((file) => {
  formData.append('media[]', file);
  });

  try {
    const res = await fetch('http://localhost/coolpage/my-app/backend/add_reply.php', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();

    if (data.success) {
onRefresh();
         const newReply = {
    ...data.reply,
    username: user.username,
    profile_picture: user.profile_picture || 'Logo/default-avatar.png',
    category: user.category,
    location: user.location,
    created_at: new Date().toISOString(),
    media: data.reply.media || [],
  };
      // Reset input
        setReplies((prev) => [...prev, newReply]);
      setReplyText('');
  setReplyMedia([])
     
onRefresh(); // ✅ Re-fetch all replies to ensure profile/media is included
      // ✅ Re-fetch all replies to ensure profile/media is included




      const resReplies = await fetch(`http://localhost/coolpage/my-app/backend/get_replies.php?post_id=${post.id}`);
      const replyData = await resReplies.json();

   if (replyData.success) {
  
  setReplies(replyData.replies); // ✅ Replace entire replies array
 // ✅ Must be an array for .slice() to work
  onRefresh();
        // Optional scroll to latest
        setTimeout(() => {
          scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);

        // Optional alert box
      
      } else {
        console.warn('Failed to refresh replies:', replyData.message);
      }
    } else {
      alert(data.message || 'Reply submission failed.');
    }
  } catch (err) {
    console.error('Network error:', err);
    alert('Network or server error: ' + err.message);
  } finally {
    setLoadingReply(false);
  }
};

const formatTimeAgo = (dateString) => {
  const diff = Date.now() - new Date(dateString).getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};

const handleShare = (id) => {
  const shareUrl = `${window.location.origin}/home/public/${id}`;

  if (navigator.share) {
    navigator
      .share({
        title: 'Check out this post!',
        url: shareUrl,
      })
      .then(() => console.log('Post shared successfully'))
      .catch((err) => console.error('Error sharing', err));
  } else {
    navigator.clipboard.writeText(shareUrl);
    alert('Link copied to clipboard!');
  }
};

  if (!post) return <div style={{ padding: '40px' }}>Loading post…</div>;

  return (
    <div style={{ background: '#f5f7fa', padding: '40px 20px', minHeight: '100vh' }}>
      <div
        style={{
          background: '#fff',
          maxWidth: '800px',
          margin: '0 auto',
          padding: '30px',
          borderRadius: '12px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            border: 'none',
            color: '#007bff',
            fontWeight: 'bold',
            marginBottom: '24px',
            cursor: 'pointer',
          }}
        >
          ← Back
        </button>

        <h1 style={{ fontSize: '1.75rem', color: '#222' }}>{post.title}</h1>

        <div
  style={{
    display: 'flex',
    alignItems: 'center',
    gap: '10px', // spacing between profile and name
    fontSize: '0.95rem',
    color: '#777',
    margin: '10px 0 20px',
  }}
>
  {/* Profile Picture */}
  <img
    src={post.profile_picture || 'Logo/default-avatar.png'}
    alt="avatar"
    style={{
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      objectFit: 'cover',
    }}
  />

  {/* Username + metadata */}
  <div>
    <strong style={{ color: '#222' }}>{post.username}</strong><br />
    <span style={{ fontSize: '12px', color: '#666' }}>
      {post.category} · {new Date(post.created_at).toLocaleString()}
    </span>
  </div>
</div>

<div style={{ marginBottom: '20px' }}>
  <p style={{ lineHeight: 1.6, color: '#333' }}>
    {showFullContent ? post.content : getShortContent(post.content)}
  </p>
  {post.content.split(/\s+/).length > 100 && (
    <button
      onClick={toggleContent}
      style={{
        background: 'none',
        color: '#007bff',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        fontWeight: 'bold',
      }}
    >
      {showFullContent ? 'See Less' : 'See More'}
    </button>
  )}
</div>
       
{Array.isArray(post.media) && post.media.length > 0 && (
  <div style={{ marginTop: '12px', position: 'relative' }}>
    <Slider {...sliderSettings}>
      {post.media.map((file, idx) => (
        <div
          key={idx}
          style={{
            height: '500px',
            backgroundColor: '#f9f9f9',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: isImage(file.url) ? 'pointer' : 'default',
          }}
          onClick={() => isImage(file.url) && setPopupPhoto(file.url)}
        >
          {isImage(file.url) ? (
            <img
              src={file.url}
              alt={`media-${idx}`}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
              }}
            />
          ) : isVideo(file.url) ? (
            <video
              controls
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
              }}
            >
              <source src={file.url} type={`video/${file.url.split('.').pop()}`} />
            </video>
          ) : null}
        </div>
      ))}
    </Slider>

    {/* Fullscreen image popup */}
    {popupPhoto && (
      <div
        onClick={() => setPopupPhoto(null)}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          cursor: 'pointer',
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'relative' }}
        >
          <img
            src={popupPhoto}
            alt="popup"
            style={{
              maxWidth: '90vw',
              maxHeight: '90vh',
              borderRadius: '10px',
              boxShadow: '0 0 20px rgba(0,0,0,0.5)',
            }}
          />
          <button
            onClick={() => setPopupPhoto(null)}
            style={{
              position: 'absolute',
              top: 6,
              right: 8,
              background: 'rgba(0,0,0,0.7)',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              fontSize: 20,
              cursor: 'pointer',
            }}
          >
            ❌
          </button>
        </div>
      </div>
    )}
  </div>
)}
      <hr style={{
  border: 'none',
  borderTop: '2px solid #ddd',
  margin: '5px 0'
}} />
  <div style={{
  display: 'flex',
 
  gap: '12px',
    
}}>

  {/* Like Button */}
  <button
    onClick={() => handleLike(post.id, 'post')}
    style={{
      background: 'transparent',
      color: userLiked[`post_${post.id}`] ? '#0284c7' : '#374151',
      border: 'none',
      fontWeight: '500',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      cursor: 'pointer',
    }}
  >
    {userLiked[`post_${post.id}`] ? <LikeButtons /> : <UnLikeButtons />}
    {likes[`post_${post.id}`] || 0}
  </button>

  {/* Share Button */}
  <button
    onClick={() => handleShare(post.id)}
    style={{
      fontSize: '14px',
      color: '#28a745',
      fontWeight: 'bold',
      background: 'transparent',
      border: 'none',
      padding: '4px 10px',
      borderRadius: '20px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
 
    }}
  >
    <ShareButton />

  </button>

</div>
     <hr style={{
  border: 'none',
  borderTop: '2px solid #ddd',
  margin: '5px 0'
}} />    
<div style={{ marginTop: '40px' }}>
      <h3>Replies</h3>

      <div
        style={{
          border: '1px solid #e0e0e0',
          borderRadius: '10px',
          padding: '16px',
          marginTop: '30px',
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
          backgroundColor: '#fafafa',
        }}
      >
        <label style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333' }}>
          Write a Reply:
        </label>
        <textarea
          placeholder="Write your thoughts..."
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          style={{
            width: '100%',
            height: '100px',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #ccc',
            fontSize: '14px',
            resize: 'vertical',
            outlineColor: '#007bff',
            marginBottom: '12px',
          }}
        />

        <label style={{ fontWeight: 'bold', color: '#333', marginBottom: '8px', display: 'block' }}>
          Add Photo or Video:
        </label>

        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          style={{
            border: '2px dashed #ccc',
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'center',
            marginBottom: '16px',
            backgroundColor: '#f8f8f8',
            cursor: 'pointer',
          }}
          onClick={() => document.getElementById('mediaUploadInput').click()}
        >
          Drag and drop files here, or click to select
          <input
            id="mediaUploadInput"
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        {/* Previews */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {replyMedia.map((file, index) => (
            <div
              key={index}
              style={{
                position: 'relative',
                width: '100px',
                height: '100px',
                border: '1px solid #ccc',
                borderRadius: '8px',
                overflow: 'hidden',
                backgroundColor: '#fff',
              }}
            >
              {file.type.startsWith('image') ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : file.type.startsWith('video') ? (
                <video
                  src={URL.createObjectURL(file)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  muted
                  loop
                />
              ) : null}

              <button
                onClick={() => removeFile(index)}
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: 'none',
                  color: '#fff',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  lineHeight: '20px',
                  textAlign: 'center',
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <button
          onClick={submitReply}
          disabled={loadingReply}
          style={{
            backgroundColor: loadingReply ? '#5aa2e6' : '#007bff',
            color: 'white',
            padding: '10px 24px',
            borderRadius: '6px',
            border: 'none',
            fontWeight: 'bold',
            cursor: loadingReply ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.3s ease',
            marginTop: '20px',
          }}
        >
          {loadingReply ? 'Submitting…' : 'Reply'}
        </button>
      </div>
 <div style={{ marginTop: '20px' }}>
  {replies.length === 0 && (
    <div style={{ color: '#888' }}>No replies yet.</div>
  )}

  {replies.slice(0, visibleCount).map((reply) => (
    <div
      key={reply.id}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        borderTop: '1px solid #eee',
        paddingTop: '16px',
        marginTop: '16px',
      }}
    >
      {/* Avatar */}
      <img
        src={ reply.profile_picture || 'Logo/default-avatar.png'}
        alt="avatar"
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          objectFit: 'cover',
        }}
      />

      {/* Reply content */}
      <div style={{ flex: 1 }}>
        {/* Header: name + metadata */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
  <strong style={{ fontSize: '14px' }}>{reply.username}</strong>
  <span style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
    {formatTimeAgo(reply.created_at)} · {reply.category || 'General'} · {reply.location || 'Philippines'}
  </span>
</div>

        {/* Text */}
        <p style={{ fontSize: '14px', color: '#333', margin: '6px 0 10px' }}>{reply.text}</p>

        {/* Media */}
        {Array.isArray(reply.media) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {reply.media.map((item, idx) =>
              item.url.endsWith('.mp4') || item.url.includes('video') ? (
                <video
                  key={idx}
                  controls
                  style={{
                    width: '100%',
                    maxWidth: '300px',
                    borderRadius: '6px',
                  }}
                >
                  <source src={item.url} type="video/mp4" />
                </video>
              ) : (
                <img
                  key={idx}
                  src={item.url}
                  alt="reply media"
                  style={{
                    width: '100%',
                    maxWidth: '300px',
                    borderRadius: '6px',
                    objectFit: 'cover',
                  }}
                />
              )
            )}
          </div>
        )}

        {/* Like Button */}
        <button
          onClick={() => handleLike(reply.id, 'reply')}
          style={{
            marginTop: '12px',
            fontSize: '13px',
            color: userLiked[`reply_${reply.id}`] ? '#0077b6' : '#555',
            fontWeight: 'bold',
            background: 'transparent',
            border: 'none',
            padding: '4px 10px',
            borderRadius: '20px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          {userLiked[`reply_${reply.id}`] ? <LikeButtons /> : <UnLikeButtons />}
          <span style={{ color: '#666' }}>{likes[`reply_${reply.id}`] || 0}</span>
        </button>
      </div>
 


        <hr style={{
  border: 'none',
  borderTop: '1px solid #ccc',
  boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
  margin: '25px 0'
}} />

      </div>
    ))}
  </div>
</div>

{replies.length > visibleCount && (
  <button
    onClick={() => setVisibleCount(prev => prev + 5)}
    style={{
  marginTop: '15px',
  backgroundColor: '#ffffffff',
  border: 'none', // ✅ removed border
  borderRadius: '6px',
  padding: '8px 16px',
  cursor: 'pointer',
  fontWeight: 'bold',
  color: '#007bff'
}}
  >
    Show more replies
  </button>
)}



        
      </div>
    </div>
  );
}
export default PostDetail;
