import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const SocialMediaScreen = () => {
  const [newPost, setNewPost] = useState('');
  const [selectedTab, setSelectedTab] = useState('feed');
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [followedAccounts, setFollowedAccounts] = useState(new Set());

  const socialPosts = [
    {
      id: '1',
      user: 'Coastal Guard Kerala',
      username: '@coastalguard_kl',
      time: '2h',
      content: 'High wave alert issued for Kerala coast. Fishermen advised to avoid venturing into the sea. Stay safe! 🌊⚠️',
      likes: 45,
      shares: 12,
      comments: 8,
      verified: true,
    },
    {
      id: '2',
      user: 'Fisher Community TN',
      username: '@fishers_tn',
      time: '4h',
      content: 'Thanks to Samudra Saathi for the timely weather updates. Our fishing community is now better prepared for sea conditions.',
      likes: 23,
      shares: 5,
      comments: 3,
      verified: false,
    },
    {
      id: '3',
      user: 'INCOIS Official',
      username: '@incois_official',
      time: '6h',
      content: 'New ocean data visualization feature now available on Samudra Saathi platform. Check real-time wave heights and current patterns.',
      likes: 78,
      shares: 34,
      comments: 15,
      verified: true,
    },
    {
      id: '4',
      user: 'Marine Researcher',
      username: '@ocean_scientist',
      time: '8h',
      content: 'Fascinating coral reef data from the recent survey. Climate change impacts are clearly visible in our coastal ecosystems. 🐠🪸',
      likes: 56,
      shares: 28,
      comments: 12,
      verified: true,
    },
  ];

  const trendingTopics = [
    { tag: '#OceanSafety', posts: '2.3K' },
    { tag: '#CoastalAlert', posts: '1.8K' },
    { tag: '#FishermenSafety', posts: '1.2K' },
    { tag: '#WeatherUpdate', posts: '956' },
    { tag: '#MarineLife', posts: '743' },
  ];

  const communityStats = [
    { label: 'Active Members', value: '12.5K', icon: 'people' },
    { label: 'Daily Posts', value: '340', icon: 'chatbubbles' },
    { label: 'Alerts Shared', value: '89', icon: 'warning' },
    { label: 'Lives Saved', value: '156', icon: 'heart' },
  ];

  const handleLike = (postId) => {
    const newLikedPosts = new Set(likedPosts);
    if (likedPosts.has(postId)) {
      newLikedPosts.delete(postId);
    } else {
      newLikedPosts.add(postId);
    }
    setLikedPosts(newLikedPosts);
  };

  const handleFollow = (username) => {
    const newFollowedAccounts = new Set(followedAccounts);
    if (followedAccounts.has(username)) {
      newFollowedAccounts.delete(username);
    } else {
      newFollowedAccounts.add(username);
    }
    setFollowedAccounts(newFollowedAccounts);
  };

  const PostCard = ({ post }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={24} color="#2196F3" />
          </View>
          <View style={styles.userDetails}>
            <View style={styles.userNameRow}>
              <Text style={styles.userName}>{post.user}</Text>
              {post.verified && (
                <Ionicons name="checkmark-circle" size={16} color="#2196F3" />
              )}
            </View>
            <Text style={styles.userHandle}>{post.username} • {post.time}</Text>
          </View>
        </View>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.postContent}>{post.content}</Text>
      
      <View style={styles.postActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleLike(post.id)}
        >
          <Ionicons 
            name={likedPosts.has(post.id) ? "heart" : "heart-outline"} 
            size={20} 
            color={likedPosts.has(post.id) ? "#FF6B6B" : "#666"} 
          />
          <Text style={[styles.actionText, likedPosts.has(post.id) && { color: '#FF6B6B' }]}>
            {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={20} color="#666" />
          <Text style={styles.actionText}>{post.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share-outline" size={20} color="#666" />
          <Text style={styles.actionText}>{post.shares}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="bookmark-outline" size={20} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const TrendingItem = ({ item }) => (
    <TouchableOpacity style={styles.trendingItem}>
      <Text style={styles.trendingTag}>{item.tag}</Text>
      <Text style={styles.trendingCount}>{item.posts} posts</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#4CAF50', '#388E3C']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>📱 Social Media</Text>
        <Text style={styles.headerSubtitle}>🤝 Community Updates & Discussions</Text>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'feed' && styles.activeTab]}
          onPress={() => setSelectedTab('feed')}
        >
          <Text style={[styles.tabText, selectedTab === 'feed' && styles.activeTabText]}>
            Feed
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'trending' && styles.activeTab]}
          onPress={() => setSelectedTab('trending')}
        >
          <Text style={[styles.tabText, selectedTab === 'trending' && styles.activeTabText]}>
            Trending
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'create' && styles.activeTab]}
          onPress={() => setSelectedTab('create')}
        >
          <Text style={[styles.tabText, selectedTab === 'create' && styles.activeTabText]}>
            Create
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'feed' && (
          <View>
            {socialPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </View>
        )}

        {selectedTab === 'trending' && (
          <View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Community Stats</Text>
              <View style={styles.statsGrid}>
                {communityStats.map((stat, index) => (
                  <View key={index} style={styles.statCard}>
                    <Ionicons name={stat.icon} size={24} color="#2196F3" />
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Trending Topics</Text>
              {trendingTopics.map((item, index) => (
                <TrendingItem key={index} item={item} />
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Accounts</Text>
              <View style={styles.accountsList}>
                <View style={styles.accountItem}>
                  <View style={styles.accountAvatar}>
                    <Ionicons name="shield-checkmark" size={24} color="#2196F3" />
                  </View>
                  <View style={styles.accountInfo}>
                    <Text style={styles.accountName}>INCOIS Official</Text>
                    <Text style={styles.accountHandle}>@incois_official</Text>
                  </View>
                  <TouchableOpacity 
                    style={[
                      styles.followButton,
                      followedAccounts.has('@incois_official') && styles.followingButton
                    ]}
                    onPress={() => handleFollow('@incois_official')}
                  >
                    <Text style={[
                      styles.followButtonText,
                      followedAccounts.has('@incois_official') && styles.followingButtonText
                    ]}>
                      {followedAccounts.has('@incois_official') ? 'Following' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.accountItem}>
                  <View style={styles.accountAvatar}>
                    <Ionicons name="boat" size={24} color="#4CAF50" />
                  </View>
                  <View style={styles.accountInfo}>
                    <Text style={styles.accountName}>Coastal Guard India</Text>
                    <Text style={styles.accountHandle}>@coastalguard_in</Text>
                  </View>
                  <TouchableOpacity 
                    style={[
                      styles.followButton,
                      followedAccounts.has('@coastalguard_in') && styles.followingButton
                    ]}
                    onPress={() => handleFollow('@coastalguard_in')}
                  >
                    <Text style={[
                      styles.followButtonText,
                      followedAccounts.has('@coastalguard_in') && styles.followingButtonText
                    ]}>
                      {followedAccounts.has('@coastalguard_in') ? 'Following' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        )}

        {selectedTab === 'create' && (
          <View style={styles.createSection}>
            <View style={styles.createPost}>
              <Text style={styles.createTitle}>Share an Update</Text>
              <TextInput
                style={styles.postInput}
                placeholder="What's happening in your coastal community?"
                multiline
                numberOfLines={4}
                value={newPost}
                onChangeText={setNewPost}
              />
              
              <View style={styles.createActions}>
                <View style={styles.mediaButtons}>
                  <TouchableOpacity style={styles.mediaButton}>
                    <Ionicons name="camera-outline" size={20} color="#2196F3" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.mediaButton}>
                    <Ionicons name="image-outline" size={20} color="#2196F3" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.mediaButton}>
                    <Ionicons name="location-outline" size={20} color="#2196F3" />
                  </TouchableOpacity>
                </View>
                
                <TouchableOpacity style={styles.postButton}>
                  <Text style={styles.postButtonText}>Post</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.guidelines}>
              <Text style={styles.guidelinesTitle}>Community Guidelines</Text>
              <Text style={styles.guidelinesText}>
                • Share accurate ocean and weather information{'\n'}
                • Be respectful to all community members{'\n'}
                • Report hazards responsibly{'\n'}
                • Help fellow coastal community members{'\n'}
                • Avoid sharing personal sensitive information
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginTop: -15,
    borderRadius: 8,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#4CAF50',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  postCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 6,
  },
  userHandle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  postContent: {
    fontSize: 16,
    lineHeight: 22,
    color: '#333',
    marginBottom: 16,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  trendingItem: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  trendingTag: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  trendingCount: {
    fontSize: 14,
    color: '#666',
  },
  accountsList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  accountAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e3f2fd',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  accountHandle: {
    fontSize: 14,
    color: '#666',
  },
  followButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  followingButton: {
    backgroundColor: '#4CAF50',
  },
  followingButtonText: {
    color: '#ffffff',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  createSection: {
    marginBottom: 25,
  },
  createPost: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  createTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  postInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 15,
    minHeight: 100,
  },
  createActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mediaButtons: {
    flexDirection: 'row',
  },
  mediaButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  postButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  postButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  guidelines: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  guidelinesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  guidelinesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default SocialMediaScreen;
