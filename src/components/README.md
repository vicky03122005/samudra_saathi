# Components Directory

This directory is reserved for reusable React Native components that can be shared across multiple screens.

## Suggested Components Structure

```
src/components/
├── common/
│   ├── Button.js          # Custom button component
│   ├── Card.js            # Reusable card component
│   ├── Header.js          # Common header component
│   ├── Loading.js         # Loading spinner component
│   └── Input.js           # Custom input component
├── charts/
│   ├── StatCard.js        # Statistics display card
│   ├── ProgressBar.js     # Progress indicator
│   └── Chart.js           # Data visualization
└── forms/
    ├── FormField.js       # Form input wrapper
    ├── Picker.js          # Custom picker component
    └── Validation.js      # Form validation helpers
```

## Example Component

```javascript
// src/components/common/Button.js
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

const Button = ({ title, onPress, variant = 'primary', disabled = false }) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[variant],
        disabled && styles.disabled
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: '#2196F3',
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryText: {
    color: '#ffffff',
  },
  secondaryText: {
    color: '#2196F3',
  },
});

export default Button;
```

## Usage in Screens

```javascript
import Button from '../components/common/Button';

// In your screen component
<Button
  title="Submit Report"
  onPress={handleSubmit}
  variant="primary"
/>
```

This approach promotes code reusability and maintains consistent UI across the app.
