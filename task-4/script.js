        // Enhanced CMS JavaScript
        
        // Content storage with enhanced structure
        let contentItems = JSON.parse(localStorage.getItem('cms-content')) || [];
        let settings = JSON.parse(localStorage.getItem('cms-settings')) || {
            siteTitle: "Enhanced CMS",
            siteDescription: "A simple content management system",
            adminEmail: ""
        };
        
        let currentContentId = null;
        let currentView = 'dashboard'; // dashboard, content, editor, settings
        
        // DOM elements
        const dashboardLink = document.getElementById('dashboard-link');
        const viewContentLink = document.getElementById('view-content-link');
        const addContentLink = document.getElementById('add-content-link');
        const settingsLink = document.getElementById('settings-link');
        
        const dashboardView = document.getElementById('dashboard-view');
        const contentDisplay = document.getElementById('content-display');
        const contentEditor = document.getElementById('content-editor');
        const settingsView = document.getElementById('settings-view');
        
        const contentList = document.getElementById('content-list');
        const contentSearch = document.getElementById('content-search');
        const categoryList = document.getElementById('category-list');
        
        // Dashboard elements
        const totalContentEl = document.getElementById('total-content');
        const publishedContentEl = document.getElementById('published-content');
        const draftContentEl = document.getElementById('draft-content');
        const lastUpdatedEl = document.getElementById('last-updated');
        const recentContentTable = document.getElementById('recent-content-table');
        
        // Content display elements
        const contentTitleDisplay = document.getElementById('content-title-display');
        const contentStatusDisplay = document.getElementById('content-status-display');
        const contentDateDisplay = document.getElementById('content-date-display');
        const contentBodyDisplay = document.getElementById('content-body-display');
        const editContentBtn = document.getElementById('edit-content-btn');
        const deleteContentBtn = document.getElementById('delete-content-btn');
        
        // Editor elements
        const contentTitle = document.getElementById('content-title');
        const contentStatus = document.getElementById('content-status');
        const contentCategory = document.getElementById('content-category');
        const contentBody = document.getElementById('content-body');
        const featuredImage = document.getElementById('featured-image');
        const saveContentBtn = document.getElementById('save-content');
        const cancelEditBtn = document.getElementById('cancel-edit');
        const previewContentBtn = document.getElementById('preview-content');
        
        // Settings elements
        const siteTitle = document.getElementById('site-title');
        const siteDescription = document.getElementById('site-description');
        const adminEmail = document.getElementById('admin-email');
        const saveSettingsBtn = document.getElementById('save-settings');
        
        // Toast notification
        const toastNotification = document.getElementById('toast-notification');
        
        // Modals
        const deleteModal = document.getElementById('delete-modal');
        const cancelDeleteBtn = document.getElementById('cancel-delete');
        const confirmDeleteBtn = document.getElementById('confirm-delete');
        const closeModalBtns = document.querySelectorAll('.close-modal');
        
        const previewModal = document.getElementById('preview-modal');
        const previewTitle = document.getElementById('preview-title');
        const previewContent = document.getElementById('preview-content');
        const closePreviewBtn = document.getElementById('close-preview');
        
        // Initialize
        document.addEventListener('DOMContentLoaded', initCMS);
        
        function initCMS() {
            // Load settings
            loadSettings();
            
            // Set up event listeners
            setupEventListeners();
            
            // Render initial views
            renderContentList();
            updateDashboardStats();
            showView(currentView);
        }
        
        function loadSettings() {
            siteTitle.value = settings.siteTitle || "Enhanced CMS";
            siteDescription.value = settings.siteDescription || "A simple content management system";
            adminEmail.value = settings.adminEmail || "";
            
            // Update page title
            document.title = settings.siteTitle || "Enhanced CMS";
        }
        
        function setupEventListeners() {
            // Navigation
            dashboardLink.addEventListener('click', (e) => {
                e.preventDefault();
                showView('dashboard');
            });
            
            viewContentLink.addEventListener('click', (e) => {
                e.preventDefault();
                showView('content');
                renderContentList();
            });
            
            addContentLink.addEventListener('click', (e) => {
                e.preventDefault();
                showEditor();
            });
            
            settingsLink.addEventListener('click', (e) => {
                e.preventDefault();
                showView('settings');
            });
            
            // Content list
            contentSearch.addEventListener('input', filterContent);
            categoryList.addEventListener('click', (e) => {
                e.preventDefault();
                if (e.target.tagName === 'A') {
                    const category = e.target.dataset.category;
                    filterContentByCategory(category);
                    
                    // Update active state
                    document.querySelectorAll('#category-list a').forEach(link => {
                        link.classList.remove('active');
                    });
                    e.target.classList.add('active');
                }
            });
            
            // Content actions
            editContentBtn.addEventListener('click', editCurrentContent);
            deleteContentBtn.addEventListener('click', showDeleteModal);
            
            // Editor actions
            saveContentBtn.addEventListener('click', saveContent);
            cancelEditBtn.addEventListener('click', cancelEdit);
            previewContentBtn.addEventListener('click', previewContent);
            
            // Settings actions
            saveSettingsBtn.addEventListener('click', saveSettings);
            
            // Modal actions
            cancelDeleteBtn.addEventListener('click', hideDeleteModal);
            confirmDeleteBtn.addEventListener('click', deleteCurrentContent);
            closeModalBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    deleteModal.style.display = 'none';
                    previewModal.style.display = 'none';
                });
            });
            
            closePreviewBtn.addEventListener('click', () => {
                previewModal.style.display = 'none';
            });
            
            // Close modals when clicking outside
            window.addEventListener('click', (e) => {
                if (e.target === deleteModal) {
                    deleteModal.style.display = 'none';
                }
                if (e.target === previewModal) {
                    previewModal.style.display = 'none';
                }
            });
        }
        
        function showView(view) {
            currentView = view;
            
            // Hide all views
            dashboardView.style.display = 'none';
            contentDisplay.style.display = 'none';
            contentEditor.style.display = 'none';
            settingsView.style.display = 'none';
            
            // Show selected view
            switch(view) {
                case 'dashboard':
                    dashboardView.style.display = 'block';
                    updateDashboardStats();
                    break;
                case 'content':
                    // This will be handled by individual content display
                    break;
                case 'editor':
                    contentEditor.style.display = 'block';
                    break;
                case 'settings':
                    settingsView.style.display = 'block';
                    break;
            }
        }
        
        function renderContentList(filteredItems = null) {
            const itemsToRender = filteredItems || contentItems;
            contentList.innerHTML = '';
            
            if (itemsToRender.length === 0) {
                contentList.innerHTML = '<li>No content found</li>';
                return;
            }
            
            // Sort by last updated (newest first)
            const sortedItems = [...itemsToRender].sort((a, b) => {
                return new Date(b.updatedAt) - new Date(a.updatedAt);
            });
            
            sortedItems.forEach(item => {
                const li = document.createElement('li');
                const link = document.createElement('a');
                link.href = '#';
                link.textContent = item.title;
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    displayContent(item.id);
                });
                
                const statusBadge = document.createElement('span');
                statusBadge.textContent = item.status === 'published' ? 'Published' : 'Draft';
                statusBadge.style.marginLeft = '10px';
                statusBadge.style.fontSize = '0.8rem';
                statusBadge.style.padding = '2px 5px';
                statusBadge.style.borderRadius = '3px';
                statusBadge.style.backgroundColor = item.status === 'published' ? 'var(--success-color)' : 'var(--warning-color)';
                statusBadge.style.color = 'white';
                
                li.appendChild(link);
                li.appendChild(statusBadge);
                contentList.appendChild(li);
            });
        }
        
        function filterContent() {
            const searchTerm = contentSearch.value.toLowerCase();
            if (searchTerm === '') {
                renderContentList();
                return;
            }
            
            const filteredItems = contentItems.filter(item => {
                return (
                    item.title.toLowerCase().includes(searchTerm) ||
                    item.body.toLowerCase().includes(searchTerm) ||
                    (item.category && item.category.toLowerCase().includes(searchTerm))
                );
            });
            
            renderContentList(filteredItems);
        }
        
        function filterContentByCategory(category) {
            if (category === 'all') {
                renderContentList();
                return;
            }
            
            const filteredItems = contentItems.filter(item => {
                if (category === 'published') return item.status === 'published';
                if (category === 'draft') return item.status === 'draft';
                return true;
            });
            
            renderContentList(filteredItems);
        }
        
        function displayContent(id) {
            const item = contentItems.find(item => item.id === id);
            if (!item) return;
            
            currentContentId = id;
            showView('content');
            contentDisplay.style.display = 'block';
            
            // Update content display
            contentTitleDisplay.textContent = item.title;
            contentStatusDisplay.textContent = item.status === 'published' ? 'Published' : 'Draft';
            contentStatusDisplay.className = item.status === 'published' ? 'status-published' : 'status-draft';
            
            const updatedDate = new Date(item.updatedAt).toLocaleString();
            contentDateDisplay.textContent = `Last updated: ${updatedDate}`;
            
            // Process content body (simple markdown-like formatting)
            let bodyContent = item.body;
            
            // Convert **bold** to <strong>
            bodyContent = bodyContent.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            
            // Convert *italic* to <em>
            bodyContent = bodyContent.replace(/\*(.*?)\*/g, '<em>$1</em>');
            
            // Convert URLs to links
            bodyContent = bodyContent.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>');
            
            // Convert line breaks to <br> and paragraphs to <p>
            bodyContent = bodyContent.split('\n\n').map(paragraph => {
                return `<p>${paragraph.replace(/\n/g, '<br>')}</p>`;
            }).join('');
            
            // Add featured image if exists
            if (item.featuredImage) {
                bodyContent = `<img src="${item.featuredImage}" alt="Featured Image" style="max-width: 100%; height: auto; margin-bottom: 1rem;"><br>${bodyContent}`;
            }
            
            contentBodyDisplay.innerHTML = bodyContent;
        }
        
        function showEditor(id = null) {
            currentContentId = id;
            showView('editor');
            
            if (id) {
                // Editing existing content
                const item = contentItems.find(item => item.id === id);
                if (item) {
                    contentTitle.value = item.title;
                    contentStatus.value = item.status;
                    contentCategory.value = item.category || '';
                    contentBody.value = item.body;
                    featuredImage.value = item.featuredImage || '';
                }
            } else {
                // Creating new content
                contentTitle.value = '';
                contentStatus.value = 'draft';
                contentCategory.value = '';
                contentBody.value = '';
                featuredImage.value = '';
            }
        }
        
        function editCurrentContent() {
            if (currentContentId) {
                showEditor(currentContentId);
            }
        }
        
        function saveContent() {
            const title = contentTitle.value.trim();
            const status = contentStatus.value;
            const category = contentCategory.value.trim();
            const body = contentBody.value.trim();
            const image = featuredImage.value.trim();
            
            if (!title || !body) {
                showToast('Title and content are required', 'error');
                return;
            }
            
            const now = new Date();
            
            if (currentContentId) {
                // Update existing content
                const index = contentItems.findIndex(item => item.id === currentContentId);
                if (index !== -1) {
                    contentItems[index] = {
                        ...contentItems[index],
                        title,
                        status,
                        category: category || undefined,
                        body,
                        featuredImage: image || undefined,
                        updatedAt: now
                    };
                    showToast('Content updated successfully');
                }
            } else {
                // Add new content
                const newContent = {
                    id: Date.now().toString(),
                    title,
                    status,
                    category: category || undefined,
                    body,
                    featuredImage: image || undefined,
                    createdAt: now,
                    updatedAt: now
                };
                contentItems.push(newContent);
                currentContentId = newContent.id;
                showToast('Content created successfully');
            }
            
            // Save to localStorage
            localStorage.setItem('cms-content', JSON.stringify(contentItems));
            
            // Update UI
            renderContentList();
            updateDashboardStats();
            
            // Show the content that was just saved
            displayContent(currentContentId);
        }
        
        function cancelEdit() {
            if (currentContentId) {
                displayContent(currentContentId);
            } else {
                showView('dashboard');
            }
        }
        
        function showDeleteModal() {
            deleteModal.style.display = 'flex';
        }
        
        function hideDeleteModal() {
            deleteModal.style.display = 'none';
        }
        
        function deleteCurrentContent() {
            if (currentContentId) {
                contentItems = contentItems.filter(item => item.id !== currentContentId);
                localStorage.setItem('cms-content', JSON.stringify(contentItems));
                
                showToast('Content deleted');
                hideDeleteModal();
                
                // Update UI
                renderContentList();
                updateDashboardStats();
                showView('dashboard');
            }
        }
        
        function previewContent() {
            const title = contentTitle.value.trim() || 'Untitled';
            const body = contentBody.value.trim() || 'No content yet';
            const image = featuredImage.value.trim();
            
            previewTitle.textContent = title;
            
            let previewHTML = '';
            if (image) {
                previewHTML += `<img src="${image}" alt="Featured Image" style="max-width: 100%; height: auto; margin-bottom: 1rem;"><br>`;
            }
            
            // Simple formatting for preview
            previewHTML += body
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>')
                .split('\n\n').map(paragraph => {
                    return `<p>${paragraph.replace(/\n/g, '<br>')}</p>`;
                }).join('');
            
            previewContent.innerHTML = previewHTML;
            previewModal.style.display = 'flex';
        }
        
        function updateDashboardStats() {
            totalContentEl.textContent = contentItems.length;
            publishedContentEl.textContent = contentItems.filter(item => item.status === 'published').length;
            draftContentEl.textContent = contentItems.filter(item => item.status === 'draft').length;
            
            // Get most recently updated content
            if (contentItems.length > 0) {
                const sorted = [...contentItems].sort((a, b) => {
                    return new Date(b.updatedAt) - new Date(a.updatedAt);
                });
                lastUpdatedEl.textContent = new Date(sorted[0].updatedAt).toLocaleDateString();
            } else {
                lastUpdatedEl.textContent = '-';
            }
            
            // Update recent content table
            recentContentTable.innerHTML = '';
            const recentItems = [...contentItems]
                .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
                .slice(0, 5);
            
            if (recentItems.length === 0) {
                recentContentTable.innerHTML = '<tr><td colspan="4">No content yet</td></tr>';
                return;
            }
            
            recentItems.forEach(item => {
                const row = document.createElement('tr');
                
                const titleCell = document.createElement('td');
                const titleLink = document.createElement('a');
                titleLink.href = '#';
                titleLink.textContent = item.title;
                titleLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    displayContent(item.id);
                });
                titleCell.appendChild(titleLink);
                
                const statusCell = document.createElement('td');
                statusCell.textContent = item.status === 'published' ? 'Published' : 'Draft';
                statusCell.className = item.status === 'published' ? 'status-published' : 'status-draft';
                
                const dateCell = document.createElement('td');
                dateCell.textContent = new Date(item.updatedAt).toLocaleDateString();
                
                const actionsCell = document.createElement('td');
                const editBtn = document.createElement('button');
                editBtn.textContent = 'Edit';
                editBtn.className = 'btn btn-secondary';
                editBtn.style.padding = '0.25rem 0.5rem';
                editBtn.style.fontSize = '0.8rem';
                editBtn.addEventListener('click', () => showEditor(item.id));
                
                actionsCell.appendChild(editBtn);
                
                row.appendChild(titleCell);
                row.appendChild(statusCell);
                row.appendChild(dateCell);
                row.appendChild(actionsCell);
                
                recentContentTable.appendChild(row);
            });
        }
        
        function saveSettings() {
            settings = {
                siteTitle: siteTitle.value.trim(),
                siteDescription: siteDescription.value.trim(),
                adminEmail: adminEmail.value.trim()
            };
            
            localStorage.setItem('cms-settings', JSON.stringify(settings));
            document.title = settings.siteTitle;
            showToast('Settings saved successfully');
        }
        
        function showToast(message, type = 'success') {
            toastNotification.textContent = message;
            toastNotification.className = 'toast';
            toastNotification.classList.add(type === 'error' ? 'error' : 'success');
            toastNotification.classList.add('show');
            
            setTimeout(() => {
                toastNotification.classList.remove('show');
            }, 3000);
        }