/* =====================================
   VEYLORA WORLD
   ZYLINE SOCIAL NETWORK
   Developer: @yzzimsd
===================================== */

const ZylineSystem = {
  profiles: [],
  posts: [],
  notifications: [],

  createProfile(data) {
    if (!data || !data.id || !data.username) {
      return false;
    }

    if (this.getProfile(data.id)) return false;

    const profile = {
      id: data.id,
      name: data.name || "New User",
      username: data.username,
      bio: data.bio || "",
      profilePicture: data.profilePicture || null,
      coverPhoto: data.coverPhoto || null,
      followers: [],
      following: [],
      blockedUsers: [],
      createdAt: new Date().toISOString()
    };

    this.profiles.push(profile);

    return profile;
  },

  getProfile(userId) {
    return this.profiles.find(
      profile => profile.id === userId
    ) || null;
  },

  findByUsername(username) {
    return this.profiles.find(
      profile =>
        profile.username.toLowerCase() ===
        username.toLowerCase()
    ) || null;
  },

  updateProfile(userId, changes) {
    const profile = this.getProfile(userId);

    if (!profile || !changes) return false;

    const allowedFields = [
      "name",
      "bio",
      "profilePicture",
      "coverPhoto"
    ];

    allowedFields.forEach(field => {
      if (changes[field] !== undefined) {
        profile[field] = changes[field];
      }
    });

    return profile;
  },

  follow(followerId, targetId) {
    const follower = this.getProfile(followerId);
    const target = this.getProfile(targetId);

    if (!follower || !target || followerId === targetId) {
      return false;
    }

    if (
      follower.blockedUsers.includes(targetId) ||
      target.blockedUsers.includes(followerId)
    ) {
      return false;
    }

    if (!follower.following.includes(targetId)) {
      follower.following.push(targetId);
      target.followers.push(followerId);

      this.notify(
        targetId,
        "New follower",
        follower.username + " started following you."
      );
    }

    return true;
  },

  unfollow(followerId, targetId) {
    const follower = this.getProfile(followerId);
    const target = this.getProfile(targetId);

    if (!follower || !target) return false;

    follower.following = follower.following.filter(
      id => id !== targetId
    );

    target.followers = target.followers.filter(
      id => id !== followerId
    );

    return true;
  },

  createPost(userId, content, photo = null) {
    const profile = this.getProfile(userId);

    if (!profile || !content?.trim() && !photo) {
      return false;
    }

    const post = {
      id: crypto.randomUUID(),
      userId,
      content: content?.trim() || "",
      photo,
      likes: [],
      comments: [],
      shares: 0,
      createdAt: new Date().toISOString()
    };

    this.posts.unshift(post);

    return post;
  },

  getFeed(userId) {
    const profile = this.getProfile(userId);

    if (!profile) return [];

    const visibleIds = [
      userId,
      ...profile.following
    ];

    return this.posts.filter(post => {
      const author = this.getProfile(post.userId);

      return (
        visibleIds.includes(post.userId) &&
        author &&
        !profile.blockedUsers.includes(post.userId) &&
        !author.blockedUsers.includes(userId)
      );
    });
  },

  likePost(postId, userId) {
    const post = this.posts.find(
      item => item.id === postId
    );

    if (!post) return false;

    const index = post.likes.indexOf(userId);

    if (index >= 0) {
      post.likes.splice(index, 1);
    } else {
      post.likes.push(userId);

      if (post.userId !== userId) {
        this.notify(
          post.userId,
          "New like",
          "Someone liked your post."
        );
      }
    }

    return true;
  },

  addComment(postId, userId, content) {
    const post = this.posts.find(
      item => item.id === postId
    );

    if (!post || !content?.trim()) return false;

    const comment = {
      id: crypto.randomUUID(),
      userId,
      content: content.trim(),
      replies: [],
      createdAt: new Date().toISOString()
    };

    post.comments.push(comment);

    return comment;
  },

  replyToComment(postId, commentId, userId, content) {
    const post = this.posts.find(
      item => item.id === postId
    );

    if (!post || !content?.trim()) return false;

    const comment = post.comments.find(
      item => item.id === commentId
    );

    if (!comment) return false;

    const reply = {
      id: crypto.randomUUID(),
      userId,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    comment.replies.push(reply);

    return reply;
  },

  sharePost(postId) {
    const post = this.posts.find(
      item => item.id === postId
    );

    if (!post) return false;

    post.shares += 1;

    return true;
  },

  deletePost(postId, userId) {
    const index = this.posts.findIndex(
      post => post.id === postId && post.userId === userId
    );

    if (index < 0) return false;

    this.posts.splice(index, 1);

    return true;
  },

  blockUser(userId, targetId) {
    const user = this.getProfile(userId);

    if (!user || userId === targetId) return false;

    if (!user.blockedUsers.includes(targetId)) {
      user.blockedUsers.push(targetId);
    }

    this.unfollow(userId, targetId);
    this.unfollow(targetId, userId);

    return true;
  },

  notify(userId, title, message) {
    const notification = {
      id: crypto.randomUUID(),
      userId,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };

    this.notifications.unshift(notification);

    return notification;
  },

  getNotifications(userId) {
    return this.notifications.filter(
      item => item.userId === userId
    );
  }
};

window.ZylineSystem = ZylineSystem;
