// Comments functionality
class CommentsManager {
    constructor() {
        this.comments = [];
        this.init();
    }

    init() {
        // Load comments from localStorage
        this.loadComments();
        
        // Set up event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Add comment button
        document.getElementById('addCommentBtn').addEventListener('click', () => this.showCommentForm());
        
        // Cancel comment button
        document.getElementById('cancelCommentBtn').addEventListener('click', () => this.hideCommentForm());
        
        // Comment form submission
        document.getElementById('commentForm').addEventListener('submit', (e) => this.handleAddComment(e));
        
        // Reply buttons (delegated event listener)
        document.getElementById('commentsList').addEventListener('click', (e) => {
            if (e.target.closest('.reply-btn')) {
                this.handleReply(e);
            }
            if (e.target.closest('.like-comment-btn')) {
                this.handleLikeComment(e);
            }
        });
    }

    loadComments(postId = null) {
        // If no postId provided and we're viewing a single post, use that post's ID
        if (!postId && window.blogManager && window.blogManager.currentPost) {
            postId = window.blogManager.currentPost.id;
        }
        
        if (!postId) return;
        
        // Try to load comments from localStorage
        const allComments = JSON.parse(localStorage.getItem('blogComments') || '{}');
        this.comments = allComments[postId] || [];
        
        // Render comments
        this.renderComments();
    }

    saveComments(postId = null) {
        if (!postId && window.blogManager && window.blogManager.currentPost) {
            postId = window.blogManager.currentPost.id;
        }
        
        if (!postId) return;
        
        // Load all comments
        const allComments = JSON.parse(localStorage.getItem('blogComments') || '{}');
        
        // Update comments for this post
        allComments[postId] = this.comments;
        
        // Save back to localStorage
        localStorage.setItem('blogComments', JSON.stringify(allComments));
        
        // Update comments count in the blog post
        if (window.blogManager && window.blogManager.currentPost) {
            const post = window.blogManager.posts.find(p => p.id === postId);
            if (post) {
                post.comments = this.comments.length;
                window.blogManager.savePosts();
                
                // Update UI if we're on the single post view
                document.getElementById('commentsCount').textContent = `(${this.comments.length})`;
                
                // Update the post card if we're on the home page
                const postCard = document.querySelector(`[data-post-id="${postId}"]`);
                if (postCard) {
                    const likeBtn = postCard.querySelector('.like-btn');
                    if (likeBtn) {
                        const icon = likeBtn.querySelector('i');
                        const countSpan = icon.nextSibling;
                        countSpan.textContent = ` ${post.likes}`;
                    }
                }
            }
        }
    }

    renderComments() {
        const commentsList = document.getElementById('commentsList');
        
        if (this.comments.length === 0) {
            commentsList.innerHTML = '<div class="no-comments">No comments yet. Be the first to comment!</div>';
            return;
        }
        
        commentsList.innerHTML = this.comments.map(comment => this.renderComment(comment)).join('');
    }

    renderComment(comment, level = 0) {
        const isLiked = this.isCommentLiked(comment.id);
        const replies = comment.replies || [];
        
        return `
            <div class="comment" data-comment-id="${comment.id}">
                <div class="comment-header">
                    <div class="comment-author">
                        <img src="${comment.author.avatar}" alt="${comment.author.name}" class="comment-author-avatar">
                        <div>
                            <div class="comment-author-name">${comment.author.name}</div>
                            <div class="comment-date">${this.formatDate(comment.date)}</div>
                        </div>
                    </div>
                    <div class="comment-actions">
                        <button class="btn-action like-comment-btn ${isLiked ? 'active' : ''}" data-comment-id="${comment.id}">
                            <i class="${isLiked ? 'fas' : 'far'} fa-heart"></i> ${comment.likes || 0}
                        </button>
                        <button class="btn-action reply-btn" data-comment-id="${comment.id}">
                            <i class="fas fa-reply"></i> Reply
                        </button>
                    </div>
                </div>
                <div class="comment-content">
                    <p>${comment.content}</p>
                </div>
                ${replies.length > 0 ? `
                    <div class="comment-replies">
                        ${replies.map(reply => this.renderComment(reply, level + 1)).join('')}
                    </div>
                ` : ''}
                ${level === 0 ? `<div class="comment-reply-form hidden" id="reply-form-${comment.id}"></div>` : ''}
            </div>
        `;
    }

    showCommentForm() {
        if (!window.authManager || !window.authManager.isLoggedIn) {
            window.authManager.showLoginModal();
            return;
        }
        
        document.getElementById('commentFormContainer').classList.remove('hidden');
        document.getElementById('commentText').focus();
    }

    hideCommentForm() {
        document.getElementById('commentFormContainer').classList.add('hidden');
        document.getElementById('commentForm').reset();
        
        // Remove any reply forms
        document.querySelectorAll('.comment-reply-form').forEach(form => {
            form.classList.add('hidden');
            form.innerHTML = '';
        });
    }

    handleAddComment(e) {
        e.preventDefault();
        
        if (!window.authManager || !window.authManager.isLoggedIn) {
            window.authManager.showLoginModal();
            return;
        }
        
        const content = document.getElementById('commentText').value.trim();
        const parentCommentId = document.getElementById('commentForm').getAttribute('data-parent-id');
        
        if (!content) {
            window.authManager.showMessage('Please enter a comment', 'error');
            return;
        }
        
        // Create new comment
        const newComment = {
            id: Date.now().toString(),
            content,
            author: {
                name: window.authManager.currentUser.name,
                avatar: 'https://via.placeholder.com/40'
            },
            date: new Date().toISOString(),
            likes: 0,
            replies: []
        };
        
        // Add to comments
        if (parentCommentId) {
            // This is a reply
            const parentComment = this.findCommentById(parentCommentId);
            if (parentComment) {
                if (!parentComment.replies) {
                    parentComment.replies = [];
                }
                parentComment.replies.push(newComment);
            }
        } else {
            // This is a top-level comment
            this.comments.push(newComment);
        }
        
        // Save comments
        this.saveComments();
        
        // Re-render comments
        this.renderComments();
        
        // Hide form and show success message
        this.hideCommentForm();
        window.authManager.showMessage('Comment added successfully!', 'success');
    }

    handleReply(e) {
        if (!window.authManager || !window.authManager.isLoggedIn) {
            window.authManager.showLoginModal();
            return;
        }
        
        const commentId = e.target.closest('.reply-btn').getAttribute('data-comment-id');
        
        // Hide main comment form if visible
        document.getElementById('commentFormContainer').classList.add('hidden');
        
        // Show or create reply form for this comment
        let replyForm = document.getElementById(`reply-form-${commentId}`);
        
        if (!replyForm) {
            replyForm = document.createElement('div');
            replyForm.id = `reply-form-${commentId}`;
            replyForm.className = 'comment-reply-form';
            e.target.closest('.comment').appendChild(replyForm);
        }
        
        if (replyForm.classList.contains('hidden')) {
            // Show reply form
            replyForm.classList.remove('hidden');
            replyForm.innerHTML = `
                <form class="comment-form">
                    <div class="form-group">
                        <textarea placeholder="Write your reply..." rows="3" required></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-outline cancel-reply-btn">Cancel</button>
                        <button type="submit" class="btn btn-primary">Post Reply</button>
                    </div>
                </form>
            `;
            
            // Set up event listeners for the reply form
            const form = replyForm.querySelector('form');
            const textarea = replyForm.querySelector('textarea');
            const cancelBtn = replyForm.querySelector('.cancel-reply-btn');
            
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const content = textarea.value.trim();
                
                if (!content) {
                    window.authManager.showMessage('Please enter a reply', 'error');
                    return;
                }
                
                // Create new reply
                const newReply = {
                    id: Date.now().toString(),
                    content,
                    author: {
                        name: window.authManager.currentUser.name,
                        avatar: 'https://via.placeholder.com/40'
                    },
                    date: new Date().toISOString(),
                    likes: 0
                };
                
                // Add to parent comment's replies
                const parentComment = this.findCommentById(commentId);
                if (parentComment) {
                    if (!parentComment.replies) {
                        parentComment.replies = [];
                    }
                    parentComment.replies.push(newReply);
                    
                    // Save comments
                    this.saveComments();
                    
                    // Re-render comments
                    this.renderComments();
                    
                    // Show success message
                    window.authManager.showMessage('Reply added successfully!', 'success');
                }
            });
            
            cancelBtn.addEventListener('click', () => {
                replyForm.classList.add('hidden');
                replyForm.innerHTML = '';
            });
            
            // Focus on textarea
            textarea.focus();
        } else {
            // Hide reply form
            replyForm.classList.add('hidden');
            replyForm.innerHTML = '';
        }
    }

    handleLikeComment(e) {
        if (!window.authManager || !window.authManager.isLoggedIn) {
            window.authManager.showLoginModal();
            return;
        }
        
        const commentId = e.target.closest('.like-comment-btn').getAttribute('data-comment-id');
        const comment = this.findCommentById(commentId);
        
        if (!comment) return;
        
        // Toggle like status
        const likedComments = JSON.parse(localStorage.getItem('likedComments') || '{}');
        
        if (likedComments[commentId]) {
            // Unlike
            comment.likes = (comment.likes || 0) - 1;
            delete likedComments[commentId];
            e.target.querySelector('i').className = 'far fa-heart';
        } else {
            // Like
            comment.likes = (comment.likes || 0) + 1;
            likedComments[commentId] = true;
            e.target.querySelector('i').className = 'fas fa-heart';
        }
        
        // Update like count in button
        e.target.querySelector('i').nextSibling.textContent = ` ${comment.likes}`;
        
        // Toggle active class
        e.target.classList.toggle('active');
        
        // Save to localStorage
        localStorage.setItem('likedComments', JSON.stringify(likedComments));
        this.saveComments();
    }

    findCommentById(commentId, comments = this.comments) {
        for (const comment of comments) {
            if (comment.id === commentId) {
                return comment;
            }
            
            if (comment.replies && comment.replies.length > 0) {
                const found = this.findCommentById(commentId, comment.replies);
                if (found) return found;
            }
        }
        
        return null;
    }

    isCommentLiked(commentId) {
        const likedComments = JSON.parse(localStorage.getItem('likedComments') || '{}');
        return !!likedComments[commentId];
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 604800) {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
}

// Initialize comments manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.commentsManager = new CommentsManager();
});