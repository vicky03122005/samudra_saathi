import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { theme, getGradient, getSeverityColor } from '../../styles/theme';

// Card Component
export const Card = ({ children, style, shadow = 'md', ...props }) => (
  <View 
    style={[
      theme.layout.card,
      theme.shadows[shadow],
      style
    ]} 
    {...props}
  >
    {children}
  </View>
);

// Button Component
export const Button = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  size = 'md', 
  disabled = false, 
  loading = false,
  icon,
  style,
  textStyle,
  ...props 
}) => {
  const gradientColors = getGradient(variant);
  const buttonHeight = theme.buttons.height[size];
  
  return (
    <TouchableOpacity 
      style={[{ borderRadius: theme.buttons.borderRadius, overflow: 'hidden' }, style]}
      onPress={onPress}
      disabled={disabled || loading}
      {...props}
    >
      <LinearGradient
        colors={disabled ? ['#E0E0E0', '#BDBDBD'] : gradientColors}
        style={[
          {
            height: buttonHeight,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: theme.spacing.md,
          }
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.textInverse} />
        ) : (
          <>
            {icon && (
              <Ionicons 
                name={icon} 
                size={theme.icons.size.md} 
                color={theme.colors.textInverse} 
                style={{ marginRight: theme.spacing.sm }}
              />
            )}
            <Text style={[
              theme.typography.button,
              { color: theme.colors.textInverse },
              textStyle
            ]}>
              {title}
            </Text>
          </>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

// Section Header Component
export const SectionHeader = ({ title, subtitle, action, style }) => (
  <View style={[{ marginBottom: theme.spacing.md }, style]}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={[theme.typography.h5, { color: theme.colors.text }]}>
        {title}
      </Text>
      {action}
    </View>
    {subtitle && (
      <Text style={[theme.typography.body2, { color: theme.colors.textSecondary, marginTop: theme.spacing.xs }]}>
        {subtitle}
      </Text>
    )}
  </View>
);

// Stat Card Component
export const StatCard = ({ title, value, subtitle, icon, color = 'primary', style }) => (
  <View style={[{ flex: 1, marginHorizontal: theme.spacing.xs }, style]}>
    <LinearGradient
      colors={getGradient(color)}
      style={[
        {
          padding: theme.spacing.md,
          borderRadius: theme.borderRadius.lg,
          alignItems: 'center',
        },
        theme.shadows.md
      ]}
    >
      {icon && (
        <Ionicons name={icon} size={theme.icons.size.lg} color={theme.colors.textInverse} />
      )}
      <Text style={[
        theme.typography.h3,
        { color: theme.colors.textInverse, marginTop: theme.spacing.sm }
      ]}>
        {value}
      </Text>
      <Text style={[
        theme.typography.caption,
        { color: theme.colors.textInverse, textAlign: 'center', marginTop: theme.spacing.xs }
      ]}>
        {title}
      </Text>
      {subtitle && (
        <Text style={[
          theme.typography.caption,
          { color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginTop: 2 }
        ]}>
          {subtitle}
        </Text>
      )}
    </LinearGradient>
  </View>
);

// Status Badge Component
export const StatusBadge = ({ status, style }) => {
  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'verified': return theme.colors.verified;
      case 'pending': return theme.colors.pending;
      case 'rejected': return theme.colors.rejected;
      case 'critical': return theme.colors.critical;
      case 'high': return theme.colors.high;
      case 'medium': return theme.colors.medium;
      case 'low': return theme.colors.low;
      default: return theme.colors.textSecondary;
    }
  };

  return (
    <View style={[
      {
        backgroundColor: getStatusColor(status),
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.md,
      },
      style
    ]}>
      <Text style={[
        theme.typography.caption,
        { color: theme.colors.textInverse, fontWeight: '600' }
      ]}>
        {status.toUpperCase()}
      </Text>
    </View>
  );
};

// Loading Component
export const Loading = ({ size = 'large', color = theme.colors.primary, style }) => (
  <View style={[
    { flex: 1, justifyContent: 'center', alignItems: 'center' },
    style
  ]}>
    <ActivityIndicator size={size} color={color} />
    <Text style={[
      theme.typography.body2,
      { color: theme.colors.textSecondary, marginTop: theme.spacing.sm }
    ]}>
      Loading...
    </Text>
  </View>
);

// Empty State Component
export const EmptyState = ({ icon, title, subtitle, action, style }) => (
  <View style={[
    { flex: 1, justifyContent: 'center', alignItems: 'center', padding: theme.spacing.xl },
    style
  ]}>
    {icon && (
      <Ionicons name={icon} size={theme.icons.size.xxl} color={theme.colors.textLight} />
    )}
    <Text style={[
      theme.typography.h6,
      { color: theme.colors.textSecondary, marginTop: theme.spacing.md, textAlign: 'center' }
    ]}>
      {title}
    </Text>
    {subtitle && (
      <Text style={[
        theme.typography.body2,
        { color: theme.colors.textLight, marginTop: theme.spacing.sm, textAlign: 'center' }
      ]}>
        {subtitle}
      </Text>
    )}
    {action && (
      <View style={{ marginTop: theme.spacing.lg }}>
        {action}
      </View>
    )}
  </View>
);

// Alert Card Component
export const AlertCard = ({ title, message, severity = 'medium', onPress, style }) => (
  <TouchableOpacity
    style={[
      {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: getSeverityColor(severity),
      },
      theme.shadows.sm,
      style
    ]}
    onPress={onPress}
  >
    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      <View style={{ 
        backgroundColor: getSeverityColor(severity) + '20',
        padding: theme.spacing.sm,
        borderRadius: theme.borderRadius.md,
        marginRight: theme.spacing.md
      }}>
        <Ionicons 
          name="warning" 
          size={theme.icons.size.md} 
          color={getSeverityColor(severity)} 
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[theme.typography.h6, { color: theme.colors.text }]}>
          {title}
        </Text>
        <Text style={[
          theme.typography.body2, 
          { color: theme.colors.textSecondary, marginTop: theme.spacing.xs }
        ]}>
          {message}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={theme.icons.size.sm} color={theme.colors.textLight} />
    </View>
  </TouchableOpacity>
);

// Media Preview Component
export const MediaPreview = ({ uri, type, style, onPress }) => (
  <TouchableOpacity
    style={[
      {
        width: 60,
        height: 60,
        borderRadius: theme.borderRadius.md,
        overflow: 'hidden',
        backgroundColor: theme.colors.borderLight,
      },
      style
    ]}
    onPress={onPress}
  >
    {type === 'video' ? (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: theme.colors.border
      }}>
        <Ionicons name="play-circle" size={theme.icons.size.lg} color={theme.colors.primary} />
      </View>
    ) : (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: theme.colors.border
      }}>
        <Ionicons name="image" size={theme.icons.size.lg} color={theme.colors.textLight} />
      </View>
    )}
  </TouchableOpacity>
);

// Progress Bar Component
export const ProgressBar = ({ progress, color = theme.colors.primary, style }) => (
  <View style={[
    {
      height: 4,
      backgroundColor: theme.colors.borderLight,
      borderRadius: 2,
      overflow: 'hidden',
    },
    style
  ]}>
    <View style={{
      height: '100%',
      width: `${Math.min(100, Math.max(0, progress * 100))}%`,
      backgroundColor: color,
    }} />
  </View>
);

// Divider Component
export const Divider = ({ style }) => (
  <View style={[
    {
      height: 1,
      backgroundColor: theme.colors.border,
      marginVertical: theme.spacing.md,
    },
    style
  ]} />
);

export default {
  Card,
  Button,
  SectionHeader,
  StatCard,
  StatusBadge,
  Loading,
  EmptyState,
  AlertCard,
  MediaPreview,
  ProgressBar,
  Divider,
};
