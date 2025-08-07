import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LikeButtons from './icon/LikeButton';
import ReplyButton from './icon/replybutton';
import UnLikeButtons from './icon/unlikebutton';
import DeleteButtons from './icon/deleteicon';

const PostList = ({ posts, onReply, user, onRefresh }) => {
  const [replyContents, setReplyContents] = useState({});
  const [mediaFiles, setMediaFiles] = useState({});
  const [showReplyBox, setShowReplyBox] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});
  const [likes, setLikes] = useState({});
  const [userLiked, setUserLiked] = useState({});
  const [showReplies, setShowReplies] = useState({});
  const scrollRef = useRef(null);
  const postsPerPage = 15;
  const [expandedContent, setExpandedContent] = useState({});
  const [isDragging, setIsDragging] = useState({});
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [expandedPostId, setExpandedPostId] = useState(null);
const [searchQuery, setSearchQuery] = useState('');
 const [selectedCategory, setSelectedCategory] = useState('');
  const [showPostForm, setShowPostForm] = useState(false);
const [sortType, setSortType] = useState('latest'); // NEW



  useEffect(() => {
    const fetchLikes = async () => {
      try {
        const res = await fetch(`http://localhost/coolpage/my-app/backend/get_likes.php`);
        const data = await res.json();
        if (data.success) {
          setLikes(data.total_likes || {});
        }
      } catch (err) {
        console.error('Error fetching likes:', err.message);
      }
    };

    fetchLikes();
  }, [posts]);

  const handleLike = async (postId) => {
    if (!user) return alert("Please log in to like posts.");
    try {
      const res = await fetch('http://localhost/coolpage/my-app/backend/like_post.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: postId, user_id: user.id })
      });
      const data = await res.json();
      if (data.success) {
        setLikes(prev => ({ ...prev, [postId]: (prev[postId] || 0) + (data.liked ? 1 : -1) }));
      }
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const sortedPosts = [...posts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const currentPosts = sortedPosts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);
  const totalPages = Math.ceil(sortedPosts.length / postsPerPage);

const formatDate = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = (now.getTime() - date.getTime()) / 1000;

  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;

  // Show localized date-time based on user's browser time zone
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short'
  }).format(date);
};

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-trigger')) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isImage = (filePath) => /\.(jpg|jpeg|png|gif|webp)$/i.test(filePath);
  const isVideo = (filePath) => /\.(mp4|webm|ogg)$/i.test(filePath);

  return (
  
  
  <div className="post-list" style={{ maxWidth: '100%', margin: 'auto', padding: '20px 120px 10px 120px' }}>
   <div
    style={{
      display: 'flex',
      alignItems: 'flex-start', // Align to top
      marginBottom: '10px',
      gap: '10px',
      flexWrap: 'wrap',
    }}
  >
    {/* Post Form */}
  
  
        {/* Search Input */}
        <input
          type="text"
          placeholder="Search posts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: 1,
              padding: '11px',
            borderRadius: '8px',
            border: '1px solid #ccc',
            fontSize: '16px',
            outline: 'none',
            minWidth: '180px',
          }}
        />
  
        {/* Category Dropdown */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: '11px',
            borderRadius: '8px',
            border: '1px solid #ccc',
            fontSize: '16px',
            outline: 'none',
            minWidth: '180px',
          }}
        >
          <option value="">All Categories</option>
          {[...new Set(posts.map((p) => p.category))].map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
  
        {/* Sort Dropdown */}
        <select
          value={sortType}
          onChange={(e) => setSortType(e.target.value)}
          style={{
              padding: '11px',
            borderRadius: '8px',
            border: '1px solid #ccc',
            fontSize: '16px',
            outline: 'none',
            minWidth: '180px',
          }}
        >
          <option value="latest">Latest</option>
          <option value="top">Top</option>
        </select>
      </div>
  
      {/* Filtered and Sorted Posts */}
      {currentPosts
        .filter((post) => {
          const matchesSearch =
            searchQuery.trim() === '' ||
            post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.username?.toLowerCase().includes(searchQuery.toLowerCase());
  
          const matchesCategory =
            selectedCategory === '' ||
            post.category?.toLowerCase() === selectedCategory.toLowerCase();
  
          return matchesSearch && matchesCategory;
        })
        .sort((a, b) => {
          if (sortType === 'latest') {
            return new Date(b.created_at) - new Date(a.created_at);
          } else if (sortType === 'top') {
            return (b.likes_count || 0) - (a.likes_count || 0);
          }
          return 0;
        })
  
   
  
    .map((post) => (
      <div key={post.id} className="post-card" style={{ borderRadius: '16px', padding: '20px', marginBottom: '20px', backgroundColor: '#fff', boxShadow: '20px 20px 20px rgba(5, 4, 4, 0.05)', border: '1px solid #eaeaea', transition: 'all 0.3s ease' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#102a43', marginBottom: '16px' }}>{post.title}</h2>

        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
          <img src={post.profile_picture || 'Logo/default-avatar.png'} alt="avatar" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', marginRight: '12px' }} />
          <div>
            <div style={{ fontWeight: 600 }}>{post.username}{post.lastname}</div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>{formatDate(post.created_at)} · {post.category} · {post.country}</div>
          </div>
        </div>

        <p style={{ fontSize: '15px', color: '#374151', marginBottom: '8px' }}>
          {expandedContent[post.id] || post.content.split(' ').length <= 50 ? post.content : post.content.split(' ').slice(0, 50).join(' ') + '...'}
        </p>

        {post.content.split(' ').length > 50 && (
          <button onClick={() => setExpandedContent(prev => ({ ...prev, [post.id]: expandedContent[post.id] ? null : post.content }))} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '14px', padding: 0 }}>
            {expandedContent[post.id] ? 'See less' : 'See more'}
          </button>
        )}

        {/* Media section */}
        {Array.isArray(post.media) && post.media.length === 1 && (
          <div style={{
            borderRadius: '10px',
            overflow: 'hidden',
            marginTop: '12px',
            height: '300px',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#f9f9f9'
          }}>
            {isImage(post.media[0].url) ? (
              <img src={post.media[0].url} alt="media" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            ) : isVideo(post.media[0].url) ? (
              <video controls style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}>
                <source src={post.media[0].url} type={`video/${post.media[0].url.split('.').pop()}`} />
              </video>
            ) : null}
          </div>
        )}


         {Array.isArray(post.media) && post.media.length === 3 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gridTemplateAreas: '"leftTop right" "leftBot right"', gap: 12, marginTop: 12, width: '100%', height: 600 }}>
              {post.media.map((f, idx) => {
                const area = idx === 0 ? 'leftTop' : idx === 1 ? 'leftBot' : 'right';
                const img = isImage(f.url);
               
              })}
            </div>
          )}

        {Array.isArray(post.media) && post.media.length > 1 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '8px',
            marginTop: '12px'
          }}>
            {(expandedPostId === post.id ? post.media : post.media.slice(0, 4)).map((mediaItem, idx) => {
              const isLast = idx === 3 && post.media.length > 4 && expandedPostId !== post.id;
              return (
                <div key={idx} style={{
                  position: 'relative',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  aspectRatio: '1 / 1',
                  backgroundColor: '#f9f9f9',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  {isImage(mediaItem.url) ? (
                    <img src={mediaItem.url} alt="media" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  ) : isVideo(mediaItem.url) ? (
                    <video controls style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}>
                      <source src={mediaItem.url} type={`video/${mediaItem.url.split('.').pop()}`} />
                    </video>
                  ) : null}

                  {isLast && (
                    <div
                      onClick={() => setExpandedPostId(post.id)}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        fontSize: '20px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      +{post.media.length - 4}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {expandedPostId === post.id && post.media.length > 4 && (
          <button onClick={() => setExpandedPostId(null)} style={{ marginTop: '10px', background: 'none', border: 'none', color: '#dc2626', fontSize: '14px', cursor: 'pointer' }}>
            Show less
          </button>
        )}

        <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
          <button onClick={() => handleLike(post.id)} style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '20px', padding: '6px 14px', color: '#2563eb', fontWeight: '500', cursor: 'pointer' }}>
            <LikeButtons />{likes[post.id] || 0}
          </button>

          {post.replies && post.replies.length > 0 && (
            <button
              onClick={() => setShowReplies(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
              style={{
                background: 'transparent',
                 border: 'none',
                 borderRadius: '20px',
                 
                 color: '#1d4ed8',
                 fontWeight: '500',
                 cursor: 'pointer',
                 objectFit: 'contain'
              }}
            >
              {showReplies[post.id] ? 'Hide replies' : `View replies (${post.replies.length})`}
            </button>
          )}
        </div>

        {showReplies[post.id] && (
          <div style={{ marginTop: '20px' }}>
            <AnimatePresence>
              {(post.replies || []).map((reply, i) => (
                <motion.div
                  key={i}
                  ref={i === (post.replies.length - 1) ? scrollRef : null}
                  initial={{ opacity: 0, translateY: 10 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  exit={{ opacity: 0, translateY: -10 }}
                  transition={{ duration: 0.3 }}
                  style={{ display: 'flex', gap: '10px', borderTop: '1px solid #eee', paddingTop: '10px', marginTop: '10px' }}
                >
                  <img src={reply.profile_picture || '/default-avatar.png'} alt="avatar" style={{ width: '35px', height: '35px', borderRadius: '50%' }} />
                  <div>
                    <strong>{reply.username}</strong>
                    <div style={{ fontSize: '12px', color: '#666' }}>{formatDate(reply.created_at)}</div>
                    <p>{reply.text}</p>
                    {(Array.isArray(reply.media) ? reply.media : []).map((item, idx) => (
                      isImage(item.url) ? (
                        <img key={idx} src={item.url} alt="reply media" style={{ maxWidth: '50%', borderRadius: '4px', marginTop: '10px' }} />
                      ) : isVideo(item.url) ? (
                        <video key={idx} controls style={{ maxWidth: '50%', borderRadius: '4px', marginTop: '10px' }}>
                          <source src={item.url} type={`video/${item.url.split('.').pop()}`} />
                        </video>
                      ) : null
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    ))}

    {totalPages > 1 && (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px', gap: '10px' }}>
        <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>&laquo; Prev</button>
        <span>Page {currentPage} of {totalPages}</span>
        <button disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>Next &raquo;</button>
      </div>
    )}
  </div>
);
}
export default PostList;
