// YouTube Channel Analytics Tool
class YouTubeAnalyzer {
    constructor() {
        // Note: This is a demo key that may not work. Users should provide their own API key.
        this.apiKey = '';
        this.channelData = null;
        this.videosData = [];
        this.allVideos = [];
    }

    // Extract channel ID from various YouTube URL formats
// Extract channel ID/handle/username rõ ràng
extractChannelInfo(input) {
    const raw = (input || '').trim();

    // URL chứa /channel/ => chắc chắn là ID
    const mChannelId = raw.match(/youtube\.com\/channel\/([^\/\?&]+)/i);
    if (mChannelId) return { type: 'id', value: mChannelId[1] };

    // URL dạng /@handle hoặc nhập @handle
    const mHandleUrl = raw.match(/youtube\.com\/@([^\/\?&]+)/i);
    if (mHandleUrl) return { type: 'handle', value: '@' + mHandleUrl[1] };
    if (raw.startsWith('@')) return { type: 'handle', value: raw };

    // Các URL cũ (/user/, /c/) hoặc nhập chữ trần => coi như username/name
    const mUser = raw.match(/youtube\.com\/user\/([^\/\?&]+)/i);
    if (mUser) return { type: 'username', value: mUser[1] };

    const mC = raw.match(/youtube\.com\/c\/([^\/\?&]+)/i);
    if (mC) return { type: 'username', value: mC[1] };

    // fallback: chữ trần (không @)
    return { type: 'username', value: raw.replace(/^@/, '') };
}


    // Get channel ID from username or handle
    // Thay getChannelId bằng bản này
async getChannelId(channelInfo) {
    const apiKey = document.getElementById('apiKeyInput').value || this.apiKey;

    if (channelInfo.type === 'id') return channelInfo.value;

    try {
        // @handle -> forHandle
        if (channelInfo.value.startsWith('@')) {
            const url = `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${encodeURIComponent(channelInfo.value)}&key=${apiKey}`;
            const res = await fetch(url);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error?.message || 'Lỗi API YouTube');
            if (data.items?.length) return data.items[0].id;
        }

        // Fallback: search theo tên/handle không @
        const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=${encodeURIComponent(channelInfo.value.replace(/^@/, ''))}&maxResults=1&key=${apiKey}`;
        const response = await fetch(searchUrl);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || 'Lỗi API YouTube');
        if (data.items?.length) return data.items[0].snippet.channelId;

        throw new Error('Không tìm thấy kênh YouTube');
    } catch (err) {
        throw new Error(`Lỗi khi tìm kênh: ${err.message}`);
    }
}


    // Get channel details
    async getChannelDetails(channelId) {
        const apiKey = document.getElementById('apiKeyInput').value || this.apiKey;
        const url = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&id=${channelId}&key=${apiKey}`;
        
        try {
            const response = await fetch(url);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error?.message || 'Lỗi API YouTube');
            }
            
            if (!data.items || data.items.length === 0) {
                throw new Error('Không tìm thấy thông tin kênh');
            }
            
            return data.items[0];
        } catch (error) {
            throw new Error(`Lỗi khi lấy thông tin kênh: ${error.message}`);
        }
    }

// Lấy toàn bộ video qua Uploads playlist (đủ 100%)
async getAllVideosFromUploads(uploadsPlaylistId) {
    const apiKey = document.getElementById('apiKeyInput').value || this.apiKey;
    let items = [];
    let pageToken;

    try {
        do {
            const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
            url.search = new URLSearchParams({
                part: 'contentDetails,snippet',
                playlistId: uploadsPlaylistId,
                maxResults: '50',
                ...(pageToken ? { pageToken } : {}),
                key: apiKey
            }).toString();

            const res = await fetch(url);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error?.message || 'Lỗi API YouTube');

            if (data.items?.length) items = items.concat(data.items);
            pageToken = data.nextPageToken;

            if (pageToken) await new Promise(r => setTimeout(r, 120));
        } while (pageToken);

        return items
            .map(it => ({
                id: it.contentDetails?.videoId,
                title: it.snippet?.title || '',
                publishedAt: it.contentDetails?.videoPublishedAt || it.snippet?.publishedAt,
                url: it.contentDetails?.videoId ? `https://www.youtube.com/watch?v=${it.contentDetails.videoId}` : ''
            }))
            .filter(v => !!v.id);
    } catch (err) {
        throw new Error(`Lỗi khi lấy danh sách video (Uploads): ${err.message}`);
    }
}

    
    // Get all videos from channel
    async getAllVideos(channelId) {
        const apiKey = document.getElementById('apiKeyInput').value || this.apiKey;
        let allVideos = [];
        let nextPageToken = '';
        let requestCount = 0;
        const maxRequests = 10; // Limit to prevent excessive API calls

        try {
            do {
                const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&order=date&maxResults=50${nextPageToken ? '&pageToken=' + nextPageToken : ''}&key=${apiKey}`;
                
                const response = await fetch(url);
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.error?.message || 'Lỗi API YouTube');
                }
                
                if (data.items) {
                    allVideos = allVideos.concat(data.items);
                }
                
                nextPageToken = data.nextPageToken;
                requestCount++;
                
                // Add delay to avoid rate limiting
                if (nextPageToken && requestCount < maxRequests) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
                
            } while (nextPageToken && requestCount < maxRequests);

            return allVideos;
        } catch (error) {
            throw new Error(`Lỗi khi lấy danh sách video: ${error.message}`);
        }
    }

async getVideoDetails(videoIds) {
    const apiKey = document.getElementById('apiKeyInput').value || this.apiKey;
    const chunks = this.chunkArray(videoIds, 50);
    const results = new Map();

    for (const chunk of chunks) {
        const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails&id=${chunk.join(',')}&key=${apiKey}`;
        try {
            const res = await fetch(url);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error?.message || 'Lỗi API YouTube');
            for (const it of (data.items || [])) results.set(it.id, it);
            await new Promise(r => setTimeout(r, 120));
        } catch (e) {
            console.error('Error fetching video details:', e);
        }
    }
    return results; // Map<videoId, item>
}


    // Helper function to split array into chunks
    chunkArray(array, size) {
        const chunks = [];
        for (let i = 0; i < array.length; i += size) {
            chunks.push(array.slice(i, i + size));
        }
        return chunks;
    }

    // Parse ISO 8601 duration to seconds
    parseDuration(duration) {
        const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
        const hours = (match[1] || '').replace('H', '') || 0;
        const minutes = (match[2] || '').replace('M', '') || 0;
        const seconds = (match[3] || '').replace('S', '') || 0;
        return parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds);
    }

    // Format duration from seconds to readable format
    formatDuration(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    // Format numbers with commas
    formatNumber(num) {
        return new Intl.NumberFormat('vi-VN').format(num);
    }

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    }

    // Display channel info
    displayChannelInfo(channelData) {
        document.getElementById('channelTitle').textContent = channelData.snippet.title;
        document.getElementById('channelDescription').textContent = channelData.snippet.description.substring(0, 200) + '...';
        document.getElementById('subscriberCount').textContent = this.formatNumber(channelData.statistics.subscriberCount || 0);
        document.getElementById('videoCount').textContent = this.formatNumber(channelData.statistics.videoCount || 0);
        document.getElementById('viewCount').textContent = this.formatNumber(channelData.statistics.viewCount || 0);
        
        document.getElementById('channelInfo').style.display = 'block';
    }

    // Display statistics
    displayStatistics(videos) {
        const totalVideos = videos.length;
        const totalViews = videos.reduce((sum, video) => sum + parseInt(video.viewCount || 0), 0);
        const avgViews = totalVideos > 0 ? Math.round(totalViews / totalVideos) : 0;
        const totalDurationSeconds = videos.reduce((sum, video) => sum + (video.durationSeconds || 0), 0);
        
        document.getElementById('totalVideos').textContent = this.formatNumber(totalVideos);
        document.getElementById('totalViews').textContent = this.formatNumber(totalViews);
        document.getElementById('avgViews').textContent = this.formatNumber(avgViews);
        document.getElementById('totalDuration').textContent = this.formatDuration(totalDurationSeconds);
    }

    // Display videos table
    displayVideosTable(videos) {
        const tbody = document.getElementById('videosTableBody');
        tbody.innerHTML = '';

        videos.forEach((video, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td class="video-title" title="${video.title}">${video.title}</td>
                <td>${this.formatDate(video.publishedAt)}</td>
                <td>${this.formatNumber(video.viewCount || 0)}</td>
                <td>${this.formatDuration(video.durationSeconds || 0)}</td>
                <td><a href="${video.url}" target="_blank" class="video-link">Xem Video</a></td>
            `;
            tbody.appendChild(row);
        });
    }

    // Show error message
    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }

    // Show success message
    showSuccess(message) {
        const successDiv = document.getElementById('successMessage');
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 3000);
    }

    // Main analyze function
    async analyze(channelInput) {
        try {
            // Show loading
            document.getElementById('loadingSection').style.display = 'block';
            document.getElementById('resultsSection').style.display = 'none';
            document.getElementById('downloadBtn').style.display = 'none';

            // Extract channel info
            const channelInfo = this.extractChannelInfo(channelInput);
            
            // Get channel ID
            const channelId = await this.getChannelId(channelInfo);
            
            // Get channel details
            this.channelData = await this.getChannelDetails(channelId);
            
            // Get all videos
            const videos = await this.getAllVideos(channelId);
            
            if (videos.length === 0) {
                throw new Error('Không tìm thấy video nào trong kênh này');
            }

           // Get uploads playlist id từ channel details
const uploadsPlaylistId = this.channelData.contentDetails?.relatedPlaylists?.uploads;
if (!uploadsPlaylistId) throw new Error('Không tìm thấy Uploads playlist của kênh');

// Lấy toàn bộ video qua Uploads (không bị cắt ~500)
const uploads = await this.getAllVideosFromUploads(uploadsPlaylistId);
if (uploads.length === 0) {
    throw new Error('Không tìm thấy video nào trong kênh này');
}

// Lấy chi tiết (views, duration) theo batch 50
const ids = uploads.map(v => v.id);
const detailsMap = await this.getVideoDetails(ids);

// Merge dữ liệu
this.allVideos = uploads.map(v => {
    const d = detailsMap.get(v.id);
    const durationISO = d?.contentDetails?.duration || 'PT0S';
    return {
        id: v.id,
        title: v.title,
        publishedAt: v.publishedAt,
        viewCount: d?.statistics?.viewCount || 0,
        duration: durationISO,
        durationSeconds: this.parseDuration(durationISO),
        url: v.url
    };
});

// Sắp xếp mới nhất trước
this.allVideos.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
            // Sort by publish date (newest first)
            this.allVideos.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

            // Display results
            this.displayChannelInfo(this.channelData);
            this.displayStatistics(this.allVideos);
            this.displayVideosTable(this.allVideos);

            // Show results section
            document.getElementById('loadingSection').style.display = 'none';
            document.getElementById('resultsSection').style.display = 'block';
            document.getElementById('downloadBtn').style.display = 'inline-block';

            this.showSuccess(`Đã phân tích thành công ${this.allVideos.length} video từ kênh "${this.channelData.snippet.title}"`);

        } catch (error) {
            document.getElementById('loadingSection').style.display = 'none';
            this.showError(error.message);
        }
    }

    // Export to CSV
    exportToCSV() {
        if (!this.allVideos || this.allVideos.length === 0) {
            this.showError('Không có dữ liệu để xuất');
            return;
        }

        const headers = ['STT', 'Tiêu đề', 'Ngày đăng', 'Lượt xem', 'Thời lượng', 'Link'];
        const csvContent = [
            headers.join(','),
            ...this.allVideos.map((video, index) => [
                index + 1,
                `"${video.title.replace(/"/g, '""')}"`,
                this.formatDate(video.publishedAt),
                video.viewCount,
                this.formatDuration(video.durationSeconds),
                video.url
            ].join(','))
        ].join('\n');

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `youtube_${this.channelData.snippet.title}_videos.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showSuccess('File CSV đã được tải xuống thành công!');
    }

    // Search and filter videos
    searchVideos(query) {
        const filteredVideos = this.allVideos.filter(video =>
            video.title.toLowerCase().includes(query.toLowerCase())
        );
        this.displayVideosTable(filteredVideos);
        this.displayStatistics(filteredVideos);
    }

    // Sort videos
    sortVideos(sortBy) {
        let sortedVideos = [...this.allVideos];
        
        switch (sortBy) {
            case 'publishedAt':
                sortedVideos.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
                break;
            case 'viewCount':
                sortedVideos.sort((a, b) => parseInt(b.viewCount) - parseInt(a.viewCount));
                break;
            case 'title':
                sortedVideos.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'duration':
                sortedVideos.sort((a, b) => b.durationSeconds - a.durationSeconds);
                break;
        }
        
        this.displayVideosTable(sortedVideos);
    }

    // Show API key info message
    showApiKeyInfo() {
        const message = `
        <strong>Lưu ý về YouTube API Key:</strong><br>
        • Để sử dụng đầy đủ tính năng, bạn cần có YouTube API Key riêng<br>
        • Không có API Key: Chỉ có thể phân tích một số kênh nhất định<br>
        • Có API Key: Phân tích được mọi kênh với 10,000 request/ngày<br>
        • Xem hướng dẫn lấy API Key trong file README.md
        `;
        
        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = message;
        infoDiv.style.cssText = `
            background: #e3f2fd;
            border: 1px solid #2196f3;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            font-size: 14px;
            line-height: 1.5;
        `;
        
        const inputSection = document.querySelector('.input-section');
        const existingInfo = inputSection.querySelector('.api-info');
        if (existingInfo) {
            existingInfo.remove();
        }
        
        infoDiv.className = 'api-info';
        inputSection.appendChild(infoDiv);
    }
}

// Initialize analyzer
const analyzer = new YouTubeAnalyzer();

// Global functions
function analyzeChannel() {
    const channelInput = document.getElementById('channelInput').value.trim();
    if (!channelInput) {
        analyzer.showError('Vui lòng nhập URL kênh YouTube hoặc tên kênh');
        return;
    }
    analyzer.analyze(channelInput);
}

function downloadCSV() {
    analyzer.exportToCSV();
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Show API key info on page load
    analyzer.showApiKeyInfo();
    
    // Search functionality
    document.getElementById('searchInput').addEventListener('input', function(e) {
        if (analyzer.allVideos && analyzer.allVideos.length > 0) {
            analyzer.searchVideos(e.target.value);
        }
    });

    // Sort functionality
    document.getElementById('sortSelect').addEventListener('change', function(e) {
        if (analyzer.allVideos && analyzer.allVideos.length > 0) {
            analyzer.sortVideos(e.target.value);
        }
    });

    // Enter key support
    document.getElementById('channelInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            analyzeChannel();
        }
    });

    // API key input
    document.getElementById('apiKeyInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            analyzeChannel();
        }
    });
});
