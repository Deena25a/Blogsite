// Blog functionality
class BlogManager {
    constructor() {
        this.posts = [];
        this.currentPost = null;
        this.filteredPosts = [];
        this.currentPage = 1;
        this.postsPerPage = 6;
        this.init();
    }

    init() {
        // Load posts from localStorage or initialize with sample data
        this.loadPosts();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Render initial posts
        this.renderPosts();
        this.renderPopularPosts();
    }

    setupEventListeners() {
        // Create post button
        document.getElementById('createPostBtn').addEventListener('click', () => {
            if (window.authManager && window.authManager.isLoggedIn) {
                this.showCreatePostModal();
            } else {
                window.authManager.showLoginModal();
            }
        });
        
        // Create post form
        document.getElementById('createPostForm').addEventListener('submit', (e) => this.handleCreatePost(e));
        
        // Preview post button
        document.getElementById('previewPostBtn').addEventListener('click', () => this.previewPost());
        
        // Filter and sort
        document.getElementById('categoryFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('sortFilter').addEventListener('change', () => this.applyFilters());
        
        // Search
        document.getElementById('searchBtn').addEventListener('click', () => this.handleSearch());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });
        
        // Category links
        document.querySelectorAll('.category-list a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const category = e.target.getAttribute('data-category');
                document.getElementById('categoryFilter').value = category;
                this.applyFilters();
            });
        });
        
        // Load more button
        document.getElementById('loadMoreBtn').addEventListener('click', () => this.loadMorePosts());
        
        // Back to home button
        document.getElementById('backToHome').addEventListener('click', () => this.showHomeView());
        
        // Post actions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.like-btn')) {
                this.handleLikePost(e);
            }
            if (e.target.closest('.bookmark-btn')) {
                this.handleBookmarkPost(e);
            }
            if (e.target.closest('.read-more-btn')) {
                this.handleReadMore(e);
            }
        });
        
        // Close create post modal
        document.querySelector('#createPostModal .close').addEventListener('click', () => {
            this.hideCreatePostModal();
        });
        
        // Rich text editor formatting
        document.querySelectorAll('.text-format').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const command = e.target.closest('.text-format').getAttribute('data-command');
                this.formatText(command);
            });
        });
    }

    loadPosts() {
        // Try to load from localStorage
        const savedPosts = localStorage.getItem('blogPosts');
        
        if (savedPosts) {
            this.posts = JSON.parse(savedPosts);
        } else {
            // Initialize with sample posts
            this.posts = this.generateSamplePosts();
            this.savePosts();
        }
        
        this.filteredPosts = [...this.posts];
    }

    generateSamplePosts() {
        const samplePosts = [
            {
                id: '1',
                title: 'Getting Started with Modern JavaScript',
                excerpt: 'Learn the fundamentals of modern JavaScript and how to write clean, efficient code for web development.',
                content: '<p>JavaScript has evolved significantly over the years. With the introduction of ES6 and beyond, developers now have access to powerful features that make coding more efficient and enjoyable.</p><p>In this post, we\'ll explore some of the most important modern JavaScript features that every developer should know.</p><h2>Arrow Functions</h2><p>Arrow functions provide a concise syntax for writing function expressions. They also handle the <code>this</code> keyword differently, which can be very useful in certain situations.</p><h2>Template Literals</h2><p>Template literals make string interpolation and multi-line strings much easier to work with.</p><h2>Destructuring</h2><p>Destructuring allows you to extract values from arrays or properties from objects into distinct variables.</p>',
                category: 'technology',
                author: {
                    name: 'Sarah Johnson',
                    avatar: 'https://via.placeholder.com/40'
                },
                date: '2025-09-28',
                image: 'https://via.placeholder.com/800x400',
                likes: 24,
                comments: 8,
                tags: ['javascript', 'web development', 'programming'],
                readTime: '5 min read'
            },
            {
                id: '2',
                title: 'The Art of Mindful Living',
                excerpt: 'Discover how mindfulness practices can transform your daily life and improve your mental well-being.',
                content: '<p>Mindfulness is the practice of purposely bringing one\'s attention to the present moment without judgment. It has been shown to reduce stress, improve focus, and contribute to a greater sense of well-being.</p><p>In our fast-paced world, taking time to be present can feel challenging, but the benefits are well worth the effort.</p><h2>Simple Mindfulness Practices</h2><p>You don\'t need to meditate for hours to experience the benefits of mindfulness. Here are some simple practices you can incorporate into your daily routine:</p><ul><li>Mindful breathing for 5 minutes each morning</li><li>Paying full attention during daily activities like eating or walking</li><li>Taking regular technology breaks throughout the day</li></ul>',
                category: 'lifestyle',
                author: {
                    name: 'Michael Chen',
                    avatar: 'https://via.placeholder.com/40'
                },
                date: '2025-09-25',
                image: 'https://via.placeholder.com/800x400',
                likes: 42,
                comments: 15,
                tags: ['mindfulness', 'wellness', 'mental health'],
                readTime: '4 min read'
            },
            {
                id: '3',
                title: 'Exploring the Hidden Gems of Southeast Asia',
                excerpt: 'A travel guide to lesser-known destinations in Southeast Asia that offer authentic cultural experiences.',
                content: '<p>Southeast Asia is known for its popular tourist destinations, but beyond the well-trodden path lie hidden gems waiting to be discovered.</p><p>These lesser-known locations offer authentic cultural experiences, stunning natural beauty, and the chance to connect with local communities in meaningful ways.</p><h2>Off-the-Beaten-Path Destinations</h2><p>Here are some incredible places in Southeast Asia that deserve more attention:</p><ul><li>The ancient temples of Bagan, Myanmar</li><li>The pristine islands of the Mergui Archipelago</li><li>The traditional villages of Northern Laos</li><li>The coffee plantations of Dalat, Vietnam</li></ul>',
                category: 'travel',
                author: {
                    name: 'Emma Rodriguez',
                    avatar: 'https://via.placeholder.com/40'
                },
                date: '2025-09-20',
                image: 'https://via.placeholder.com/800x400',
                likes: 31,
                comments: 12,
                tags: ['travel', 'southeast asia', 'culture'],
                readTime: '6 min read'
            },
            {
                id: '4',
                title: 'The Science of Perfect Coffee Brewing',
                excerpt: 'Learn the scientific principles behind brewing the perfect cup of coffee every time.',
                content: '<p>Brewing great coffee is both an art and a science. Understanding the basic principles can help you consistently make better coffee at home.</p><p>From water temperature to grind size, each variable plays a crucial role in the final flavor of your brew.</p><h2>Key Variables in Coffee Brewing</h2><p>To brew excellent coffee, pay attention to these critical factors:</p><ul><li><strong>Water temperature:</strong> Optimal range is 195-205°F (90-96°C)</li><li><strong>Grind size:</strong> Should match your brewing method</li><li><strong>Brew time:</strong> Varies by method but typically 2-4 minutes</li><li><strong>Coffee-to-water ratio:</strong> Generally 1:15 to 1:18</li></ul>',
                category: 'food',
                author: {
                    name: 'David Kim',
                    avatar: 'https://via.placeholder.com/40'
                },
                date: '2025-09-15',
                image: 'https://via.placeholder.com/800x400',
                likes: 28,
                comments: 9,
                tags: ['coffee', 'brewing', 'food science'],
                readTime: '5 min read'
            },
            {
                id: '5',
                title: 'Building Responsive Web Design with CSS Grid',
                excerpt: 'A comprehensive guide to creating responsive layouts using modern CSS Grid techniques.',
                content: '<p>CSS Grid has revolutionized how we create layouts for the web. With its two-dimensional system, we can create complex, responsive designs with less code and more flexibility.</p><p>In this guide, we\'ll explore the fundamental concepts of CSS Grid and how to use them to build modern, responsive websites.</p><h2>CSS Grid Basics</h2><p>CSS Grid allows you to create two-dimensional layouts with rows and columns. Here are the key concepts:</p><ul><li><strong>Grid Container:</strong> The element that contains the grid</li><li><strong>Grid Items:</strong> The direct children of the grid container</li><li><strong>Grid Lines:</strong> The dividing lines that make up the grid</li><li><strong>Grid Tracks:</strong> The space between two adjacent grid lines</li></ul>',
                category: 'technology',
                author: {
                    name: 'Lisa Wang',
                    avatar: 'https://via.placeholder.com/40'
                },
                date: '2025-09-10',
                image: 'https://via.placeholder.com/800x400',
                likes: 37,
                comments: 14,
                tags: ['css', 'web design', 'responsive design'],
                readTime: '7 min read'
            },
            {
                id: '6',
                title: 'The Benefits of Plant-Based Eating',
                excerpt: 'Exploring the health and environmental benefits of incorporating more plant-based foods into your diet.',
                content: '<p>Plant-based eating has gained significant attention in recent years, and for good reason. Research continues to show the numerous benefits of diets rich in fruits, vegetables, whole grains, and legumes.</p><p>Whether you\'re considering going fully vegan or simply want to incorporate more plant-based meals, understanding the benefits can help motivate your choices.</p><h2>Health Benefits of Plant-Based Diets</h2><p>Studies have linked plant-based diets to:</p><ul><li>Reduced risk of heart disease</li><li>Lower blood pressure</li><li>Improved digestive health</li><li>Better weight management</li><li>Reduced risk of certain cancers</li></ul>',
                category: 'health',
                author: {
                    name: 'James Wilson',
                    avatar: 'https://via.placeholder.com/40'
                },
                date: '2025-09-05',
                image: 'https://via.placeholder.com/800x400',
                likes: 45,
                comments: 18,
                tags: ['nutrition', 'health', 'plant-based'],
                readTime: '6 min read'
            }
        ];
        
        return samplePosts;
    }

    savePosts() {
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));
    }

    renderPosts() {
        const blogGrid = document.getElementById('blogGrid');
        const startIndex = (this.currentPage - 1) * this.postsPerPage;
        const endIndex = startIndex + this.postsPerPage;
        const postsToShow = this.filteredPosts.slice(0, endIndex);
        
        if (postsToShow.length === 0) {
            blogGrid.innerHTML = '<div class="no-posts">No posts found matching your criteria.</div>';
            document.getElementById('loadMoreBtn').classList.add('hidden');
            return;
        }
        
        blogGrid.innerHTML = postsToShow.map(post => `
            <div class="blog-card" data-post-id="${post.id}">
                <img src="${post.image}" alt="${post.title}" class="blog-card-image">
                <div class="blog-card-content">
                    <span class="blog-card-category">${this.formatCategory(post.category)}</span>
                    <h3 class="blog-card-title">${post.title}</h3>
                    <p class="blog-card-excerpt">${post.excerpt}</p>
                    <div class="blog-card-meta">
                        <div class="blog-card-author">
                            <img src="${post.author.avatar}" alt="${post.author.name}" class="author-avatar">
                            <span>${post.author.name}</span>
                        </div>
                        <div class="blog-card-stats">
                            <span>${this.formatDate(post.date)} • ${post.readTime}</span>
                        </div>
                    </div>
                    <div class="blog-card-actions">
                        <button class="btn btn-outline read-more-btn" data-post-id="${post.id}">Read More</button>
                        <div class="post-actions">
                            <button class="btn-action like-btn ${this.isPostLiked(post.id) ? 'active' : ''}" data-post-id="${post.id}">
                                <i class="${this.isPostLiked(post.id) ? 'fas' : 'far'} fa-heart"></i> ${post.likes}
                            </button>
                            <button class="btn-action bookmark-btn ${this.isPostBookmarked(post.id) ? 'active' : ''}" data-post-id="${post.id}">
                                <i class="${this.isPostBookmarked(post.id) ? 'fas' : 'far'} fa-bookmark"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Show/hide load more button
        if (endIndex >= this.filteredPosts.length) {
            document.getElementById('loadMoreBtn').classList.add('hidden');
        } else {
            document.getElementById('loadMoreBtn').classList.remove('hidden');
        }
    }

    renderPopularPosts() {
        const popularPostsContainer = document.querySelector('.popular-posts');
        const popularPosts = [...this.posts]
            .sort((a, b) => (b.likes + b.comments) - (a.likes + a.comments))
            .slice(0, 3);
        
        popularPostsContainer.innerHTML = popularPosts.map(post => `
            <div class="popular-post">
                <img src="${post.image}" alt="${post.title}" class="popular-post-image">
                <div class="popular-post-content">
                    <h4>${post.title}</h4>
                    <div class="popular-post-meta">
                        <span>${this.formatDate(post.date)} • ${post.readTime}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    applyFilters() {
        const categoryFilter = document.getElementById('categoryFilter').value;
        const sortFilter = document.getElementById('sortFilter').value;
        
        // Filter by category
        if (categoryFilter === 'all') {
            this.filteredPosts = [...this.posts];
        } else {
            this.filteredPosts = this.posts.filter(post => post.category === categoryFilter);
        }
        
        // Sort posts
        switch (sortFilter) {
            case 'newest':
                this.filteredPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
                break;
            case 'oldest':
                this.filteredPosts.sort((a, b) => new Date(a.date) - new Date(b.date));
                break;
            case 'popular':
                this.filteredPosts.sort((a, b) => (b.likes + b.comments) - (a.likes + a.comments));
                break;
        }
        
        // Reset to first page
        this.currentPage = 1;
        
        // Re-render posts
        this.renderPosts();
    }

    handleSearch() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        
        if (!searchTerm) {
            this.filteredPosts = [...this.posts];
        } else {
            this.filteredPosts = this.posts.filter(post => 
                post.title.toLowerCase().includes(searchTerm) ||
                post.excerpt.toLowerCase().includes(searchTerm) ||
                post.content.toLowerCase().includes(searchTerm) ||
                post.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }
        
        // Reset to first page
        this.currentPage = 1;
        
        // Re-render posts
        this.renderPosts();
    }

    loadMorePosts() {
        this.currentPage++;
        this.renderPosts();
    }

    handleReadMore(e) {
        const postId = e.target.getAttribute('data-post-id');
        this.showSinglePost(postId);
    }

    showSinglePost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;
        
        this.currentPost = post;
        
        // Update single post view
        document.getElementById('singlePostTitle').textContent = post.title;
        document.getElementById('singlePostAuthor').textContent = post.author.name;
        document.getElementById('singlePostDate').textContent = this.formatDate(post.date);
        document.getElementById('singlePostImage').src = post.image;
        document.getElementById('singlePostImage').alt = post.title;
        document.getElementById('singlePostContent').innerHTML = post.content;
        document.getElementById('likeCount').textContent = post.likes;
        
        // Update tags
        const tagsContainer = document.getElementById('singlePostTags');
        tagsContainer.innerHTML = post.tags.map(tag => 
            `<span class="tag">${tag}</span>`
        ).join('');
        
        // Update comments count
        document.getElementById('commentsCount').textContent = `(${post.comments})`;
        
        // Switch to single post view
        document.querySelector('.main-content').classList.add('hidden');
        document.getElementById('singlePostView').classList.remove('hidden');
        
        // Load comments for this post
        if (window.commentsManager) {
            window.commentsManager.loadComments(postId);
        }
    }

    showHomeView() {
        document.querySelector('.main-content').classList.remove('hidden');
        document.getElementById('singlePostView').classList.add('hidden');
        this.currentPost = null;
    }

    showCreatePostModal() {
        document.getElementById('createPostModal').classList.add('active');
    }

    hideCreatePostModal() {
        document.getElementById('createPostModal').classList.remove('active');
        document.getElementById('createPostForm').reset();
        document.getElementById('postContent').innerHTML = '';
    }

    handleCreatePost(e) {
        e.preventDefault();
        
        if (!window.authManager || !window.authManager.isLoggedIn) {
            window.authManager.showMessage('Please log in to create a post', 'error');
            return;
        }
        
        const title = document.getElementById('postTitle').value;
        const category = document.getElementById('postCategory').value;
        const content = document.getElementById('postContent').innerHTML;
        const tags = document.getElementById('postTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
        
        if (!title || !category || !content) {
            window.authManager.showMessage('Please fill in all required fields', 'error');
            return;
        }
        
        // Create new post
        const newPost = {
            id: Date.now().toString(),
            title,
            excerpt: this.generateExcerpt(content),
            content,
            category,
            author: {
                name: window.authManager.currentUser.name,
                avatar: 'https://via.placeholder.com/40'
            },
            date: new Date().toISOString().split('T')[0],
            image: 'https://via.placeholder.com/800x400',
            likes: 0,
            comments: 0,
            tags,
            readTime: this.calculateReadTime(content) + ' min read'
        };
        
        // Add to posts array
        this.posts.unshift(newPost);
        this.savePosts();
        
        // Update filtered posts if needed
        if (this.filteredPosts === this.posts) {
            this.filteredPosts.unshift(newPost);
        } else {
            // Reapply filters to include new post
            this.applyFilters();
        }
        
        // Re-render posts
        this.renderPosts();
        this.renderPopularPosts();
        
        // Hide modal and show success message
        this.hideCreatePostModal();
        window.authManager.showMessage('Post published successfully!', 'success');
    }

    previewPost() {
        // In a real application, this would show a preview of the post
        window.authManager.showMessage('Preview functionality would be implemented here', 'info');
    }

    handleLikePost(e) {
        if (!window.authManager || !window.authManager.isLoggedIn) {
            window.authManager.showMessage('Please log in to like posts', 'error');
            return;
        }
        
        const postId = e.target.closest('.like-btn').getAttribute('data-post-id');
        const post = this.posts.find(p => p.id === postId);
        
        if (!post) return;
        
        // Toggle like status
        const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '{}');
        
        if (likedPosts[postId]) {
            // Unlike
            post.likes--;
            delete likedPosts[postId];
            e.target.querySelector('i').className = 'far fa-heart';
        } else {
            // Like
            post.likes++;
            likedPosts[postId] = true;
            e.target.querySelector('i').className = 'fas fa-heart';
        }
        
        // Update like count in button
        e.target.querySelector('i').nextSibling.textContent = ` ${post.likes}`;
        
        // Toggle active class
        e.target.classList.toggle('active');
        
        // Save to localStorage
        localStorage.setItem('likedPosts', JSON.stringify(likedPosts));
        this.savePosts();
        
        // Update single post view if currently viewing this post
        if (this.currentPost && this.currentPost.id === postId) {
            document.getElementById('likeCount').textContent = post.likes;
        }
    }

    handleBookmarkPost(e) {
        if (!window.authManager || !window.authManager.isLoggedIn) {
            window.authManager.showMessage('Please log in to bookmark posts', 'error');
            return;
        }
        
        const postId = e.target.closest('.bookmark-btn').getAttribute('data-post-id');
        
        // Toggle bookmark status
        const bookmarkedPosts = JSON.parse(localStorage.getItem('bookmarkedPosts') || '{}');
        
        if (bookmarkedPosts[postId]) {
            // Remove bookmark
            delete bookmarkedPosts[postId];
            e.target.querySelector('i').className = 'far fa-bookmark';
        } else {
            // Add bookmark
            bookmarkedPosts[postId] = true;
            e.target.querySelector('i').className = 'fas fa-bookmark';
        }
        
        // Toggle active class
        e.target.classList.toggle('active');
        
        // Save to localStorage
        localStorage.setItem('bookmarkedPosts', JSON.stringify(bookmarkedPosts));
        
        window.authManager.showMessage(
            bookmarkedPosts[postId] ? 'Post bookmarked!' : 'Bookmark removed',
            'info'
        );
    }

    isPostLiked(postId) {
        const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '{}');
        return !!likedPosts[postId];
    }

    isPostBookmarked(postId) {
        const bookmarkedPosts = JSON.parse(localStorage.getItem('bookmarkedPosts') || '{}');
        return !!bookmarkedPosts[postId];
    }

    formatText(command) {
        document.execCommand(command, false, null);
        document.getElementById('postContent').focus();
    }

    generateExcerpt(content) {
        // Remove HTML tags and limit to 150 characters
        const text = content.replace(/<[^>]*>/g, '');
        return text.length > 150 ? text.substring(0, 150) + '...' : text;
    }

    calculateReadTime(content) {
        // Estimate read time based on word count
        const text = content.replace(/<[^>]*>/g, '');
        const wordCount = text.split(/\s+/).length;
        const readTimeMinutes = Math.ceil(wordCount / 200); // Average reading speed
        return readTimeMinutes || 1;
    }

    formatCategory(category) {
        return category.charAt(0).toUpperCase() + category.slice(1);
    }

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }
}

// Initialize blog manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.blogManager = new BlogManager();
});