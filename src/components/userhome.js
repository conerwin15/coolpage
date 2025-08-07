import React, { useEffect, useState } from 'react';
import PostList from '../components/PostList';
import OnlineUsersSidebar from '../components/OnlineUsersSidebar';
import CreateGroup from '../components/groups/CreateGroup';
import InviteUser from '../components/groups/InviteUser';
import GroupLists from '../components/groups/GroupList';
import { Link } from 'react-router-dom';


const UserHome = ({ user, posts, onRefresh, onLike, likes, userLiked, onLogout, navigateToProfile }) => {
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const postsPerPage = 5;
    const [groupId, setGroupId] = useState(null);

const [selectedGroupId, setSelectedGroupId,  ] = useState(null);
  useEffect(() => {
    const checkScreen = () => setIsMobile(window.innerWidth <= 768);
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  useEffect(() => {
    if (posts && posts.length) setLoading(false);
  }, [posts]);

  if (!user) return <p>Please log in to view the posts.</p>;

  const totalPages = Math.ceil(posts.length / postsPerPage);
  const startIndex = (currentPage - 1) * postsPerPage;
  const currentPosts = posts.slice(startIndex, startIndex + postsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
  <div>
    {loading ? (
      <p style={{ textAlign: 'center' }}>Loading posts...</p>
    ) : (
      <>
        <div
          style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            height: 'calc(100vh - 80px)',
            overflow: 'hidden',
          }}
        >
          {!isMobile && (
            <div
              style={{
                width: '300px',
                borderRight: '1px solid #ddd',
                overflowY: 'auto',
                padding: '12px',
                background: '#f1f1f1',
              }}
            >
              <CreateGroup  user={user} groupId={groupId} />
            </div>
          )}

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              backgroundColor: '#fff',
              padding: '16px',
            }}
          >
            <PostList
              posts={currentPosts}
              user={user}
              onReply={() => {}}
              onRefresh={onRefresh}
              onLike={onLike}
              likes={likes}
              userLiked={userLiked}
            />
          </div>

          {!isMobile || showSidebar ? (
            <div
              style={{
                width: '240px',
                borderLeft: '1px solid #ddd',
                background: '#f9f9f9',
                overflowY: 'auto',
                padding: '12px 10px',
              }}
            >
              <OnlineUsersSidebar user={user} />
            </div>
          ) : null}
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '15px', gap: '10px' }}>
            <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>
              &laquo; Prev
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>
              Next &raquo;
            </button>
          </div>
        )}

        {isMobile && (
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            style={{
              position: 'fixed',
              bottom: '20px',
              right: '20px',
              zIndex: 1000,
              backgroundColor: '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: '50px',
              padding: '10px 16px',
              fontSize: '14px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
              cursor: 'pointer',
            }}
          >
            {showSidebar ? 'Hide Online Users' : 'Show Online Users'}
          </button>
        )}
      </>
    )}
  </div>
);

};

export default UserHome;
