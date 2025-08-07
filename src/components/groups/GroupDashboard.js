import React, { useEffect, useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import InviteUser from './InviteUser';
import GroupPostList from '../groups/GroupPosts'; // Adjust path if needed

const GroupDashboard = ({ user, posts, onRefresh, onLike, likes, userLiked, onLogout, navigateToProfile }) => {
  const { groupId } = useParams(); // Get the group ID from URL
 
  const numericGroupId = Number(groupId); // convert to number

const [groupPosts, setGroupPosts] = useState([]);
const [groupMembers, setGroupMembers] = useState([]);







const fetchPosts = useCallback(async () => {
  if (!groupId || !user?.id) return;

  try {
    const res = await fetch(`http://localhost/coolpage/my-app/backend/get_group_posts.php?group_id=${groupId}&user_id=${user.id}`);
    const data = await res.json();

    if (data.success) {
      setGroupPosts(data.posts || []);

      // If your backend includes members info as part of the response
      if (data.members) {
        setGroupMembers(data.members); // [{ group_id, user_id, invited_by }]
      }

      // Optionally refresh the UI
      if (onRefresh) onRefresh();
    } else {
      console.error('Failed to fetch posts');
    }
  } catch (err) {
    console.error('Error fetching group posts:', err);
  }
}, [groupId, user?.id, onRefresh]);
  
  // Optional: You can use useCallback if needed to avoid redefining on every render
  

  useEffect(() => {
    fetchPosts(); // Initial fetch
  }, [fetchPosts]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Left Sidebar – Invite User */}
      <div style={{
        width: '260px',
        padding: '16px',
        borderRight: '1px solid #ccc',
        backgroundColor: '#f8f9fa',
        overflowY: 'auto'
      }}>


 <InviteUser groupId={numericGroupId} user={user} />



      </div>

      {/* Center – Group Post List */}
      <div style={{
        flex: 1,
        padding: '20px',
        backgroundColor: '#fff',
        overflowY: 'auto'
      }}>
        <h2 style={{ marginBottom: '20px' }}></h2>
        <GroupPostList
          groupId={groupId}
          user={user}
          posts={posts}
          onRefresh={onRefresh}
          onLike={onLike}
          likes={likes}
          userLiked={userLiked}
        />
      </div>

      
    </div>
  );
};

export default GroupDashboard;
