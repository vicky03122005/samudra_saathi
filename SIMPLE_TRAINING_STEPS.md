# 🚀 Simple Steps to Train Your Own Ocean Hazard Model

## Quick Overview

**Current Model:** `Nilayan87/ocean_hazard`
- **Architecture:** Vision Transformer (ViT) or similar
- **What it is:** A deep learning image classifier trained to detect ocean hazards
- **How it works:** Neural network with millions of parameters learned from thousands of images

---

## 🎯 Goal: Achieve 90%+ Accuracy

### **What You Need:**

1. **Dataset:** 9,000+ ocean images (1,000 per hazard type)
2. **GPU:** Google Colab (free), AWS, or local NVIDIA GPU
3. **Time:** 2-4 hours training on GPU
4. **Budget:** $0-50 (if using cloud GPU)

---

## 📊 Model Architecture Explained

### **What Model Is Being Used:**

**Vision Transformer (ViT) - Recommended** ⭐

```
Input Image (224x224)
        ↓
Split into 16x16 patches
        ↓
Embed each patch → vectors
        ↓
12 Transformer layers
  ├─ Self-attention
  ├─ Feed-forward network
  └─ Layer normalization
        ↓
Classification head
        ↓
Output: 9 hazard classes
```

**Why ViT?**
- ✅ State-of-the-art accuracy (90-95%)
- ✅ Pre-trained on 1.2M images (ImageNet)
- ✅ Works great with transfer learning
- ✅ Good with ocean/nature images

**Alternative: ResNet-50 (also good)**
```
Input → Conv layers → Residual blocks → Pooling → FC layer → Output
```

---

## 📋 5-Step Training Process

### **Step 1: Collect Data** (Most Important!)

You need images for each hazard type:

| Class | Required Images | Where to Get |
|-------|----------------|--------------|
| High Waves | 1,000+ | YouTube videos, beach cams |
| Sharks | 1,000+ | Marine databases, Kaggle |
| Jellyfish | 1,000+ | iNaturalist, marine sites |
| Pollution | 1,000+ | Environmental NGOs |
| Oil Spill | 1,000+ | News archives, NOAA |
| Debris | 1,000+ | Ocean cleanup orgs |
| Algae Bloom | 1,000+ | Satellite images, research |
| Drowning | 1,000+ | Lifeguard training videos |
| Safe | 1,000+ | Beach photos, travel sites |

**Total:** 9,000 images minimum

**Quality Tips:**
- ✅ High resolution (at least 512x512)
- ✅ Diverse angles and conditions
- ✅ Different times of day
- ✅ Various ocean types (pacific, atlantic, etc.)
- ✅ Manually verify labels

---

### **Step 2: Setup Environment**

**Option A: Google Colab (Free & Easy)** ⭐

1. Go to https://colab.research.google.com/
2. Create new notebook
3. Select GPU: Runtime → Change runtime type → GPU
4. Run these commands:

```python
!pip install transformers datasets pillow torch torchvision
!pip install wandb matplotlib seaborn
```

**Option B: Local Setup (If you have NVIDIA GPU)**

```bash
# Install Python 3.8+
# Install CUDA 11.7+

pip install torch torchvision --index-url https://download.pytorch.org/whl/cu117
pip install transformers datasets pillow wandb
```

---

### **Step 3: Organize Your Data**

Create this folder structure:

```
ocean_hazard_dataset/
├── train/ (70% of data)
│   ├── high_waves/ (700+ images)
│   ├── sharks/ (700+ images)
│   ├── jellyfish/ (700+ images)
│   ├── pollution/ (700+ images)
│   ├── oil_spill/ (700+ images)
│   ├── debris/ (700+ images)
│   ├── algae_bloom/ (700+ images)
│   ├── drowning/ (700+ images)
│   └── safe/ (700+ images)
├── validation/ (15% of data)
│   └── [same structure]
└── test/ (15% of data)
    └── [same structure]
```

**Split automatically:**

```python
import os
import shutil
from sklearn.model_selection import train_test_split

def split_dataset(source_dir, train_ratio=0.7, val_ratio=0.15):
    """Split images into train/val/test sets"""
    for class_name in os.listdir(source_dir):
        class_path = os.path.join(source_dir, class_name)
        images = os.listdir(class_path)
        
        # Split
        train, temp = train_test_split(images, train_size=train_ratio)
        val, test = train_test_split(temp, train_size=val_ratio/(1-train_ratio))
        
        # Move files
        for img in train:
            shutil.copy(
                os.path.join(class_path, img),
                f"ocean_hazard_dataset/train/{class_name}/{img}"
            )
        # Repeat for val and test...
```

---

### **Step 4: Train the Model**

Copy the training code from `MODEL_TRAINING_GUIDE.md` or use this simplified version:

```python
from transformers import ViTForImageClassification, TrainingArguments, Trainer
from torchvision import datasets, transforms
import torch

# 1. Load pre-trained model
model = ViTForImageClassification.from_pretrained(
    "google/vit-base-patch16-224",
    num_labels=9,  # 9 hazard classes
    ignore_mismatched_sizes=True
)

# 2. Data augmentation
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(15),
    transforms.ColorJitter(0.2, 0.2, 0.2, 0.1),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

# 3. Load datasets
train_dataset = datasets.ImageFolder("ocean_hazard_dataset/train", transform=transform)
val_dataset = datasets.ImageFolder("ocean_hazard_dataset/validation", transform=transform)

# 4. Training configuration
training_args = TrainingArguments(
    output_dir="./ocean_hazard_model",
    num_train_epochs=30,
    per_device_train_batch_size=32,
    learning_rate=2e-5,
    evaluation_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True,
    metric_for_best_model="accuracy",
    fp16=True,  # Faster training
)

# 5. Metrics
def compute_metrics(pred):
    labels = pred.label_ids
    preds = pred.predictions.argmax(-1)
    acc = (preds == labels).mean()
    return {"accuracy": acc}

# 6. Create trainer
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_dataset,
    eval_dataset=val_dataset,
    compute_metrics=compute_metrics,
)

# 7. TRAIN!
print("Starting training...")
trainer.train()

# 8. Save model
trainer.save_model("./ocean_hazard_final")
print("Training complete! Model saved.")
```

**Run it:**
```bash
python train_model.py
```

**Training time:**
- Google Colab GPU: 2-3 hours
- Local RTX 3080: 1-2 hours
- AWS p3.2xlarge: 1.5 hours
- CPU only: 24-48 hours ⚠️ (not recommended)

---

### **Step 5: Evaluate & Achieve 90%**

```python
# Test the model
test_results = trainer.evaluate(test_dataset)
print(f"Test Accuracy: {test_results['eval_accuracy']:.2%}")

# If accuracy < 90%, try:
if test_results['eval_accuracy'] < 0.90:
    print("Tips to improve:")
    print("1. Add more diverse training data")
    print("2. Train for more epochs (try 50)")
    print("3. Adjust learning rate (try 1e-5 or 5e-5)")
    print("4. Use stronger augmentation")
    print("5. Try ensemble of models")
```

---

## 🎯 How to Reach 90%+ Accuracy

### **Checklist:**

- ✅ **Data Quality** (40% impact)
  - [ ] 1,000+ images per class
  - [ ] High resolution images
  - [ ] Balanced classes
  - [ ] Clean labels
  - [ ] Diverse conditions

- ✅ **Data Augmentation** (25% impact)
  - [ ] Random flips
  - [ ] Color jittering
  - [ ] Rotation
  - [ ] Zoom/crop
  - [ ] Brightness adjustment

- ✅ **Model Architecture** (20% impact)
  - [ ] Use ViT or ResNet-50
  - [ ] Pre-trained on ImageNet
  - [ ] Fine-tune all layers
  - [ ] Appropriate depth

- ✅ **Training Strategy** (15% impact)
  - [ ] Learning rate: 1e-5 to 5e-5
  - [ ] Batch size: 32-64
  - [ ] Epochs: 30-50
  - [ ] Early stopping
  - [ ] Save best model

---

## 📊 Expected Results

### **Training Progress:**

```
Epoch 1:  Train Loss: 2.15 | Val Acc: 45.2%
Epoch 5:  Train Loss: 0.95 | Val Acc: 68.5%
Epoch 10: Train Loss: 0.62 | Val Acc: 78.3%
Epoch 15: Train Loss: 0.45 | Val Acc: 84.7%
Epoch 20: Train Loss: 0.32 | Val Acc: 88.2%
Epoch 25: Train Loss: 0.25 | Val Acc: 90.5% ✅
Epoch 30: Train Loss: 0.21 | Val Acc: 91.8% ✅

Final Test Accuracy: 92.3% ✅✅✅
```

---

## 🚀 Deploy Your Trained Model

### **Option 1: Upload to Hugging Face**

```python
# Login
!huggingface-cli login

# Push model
trainer.push_to_hub("your-username/ocean-hazard-90percent")

# Use in your app
model_id = "your-username/ocean-hazard-90percent"
```

### **Option 2: Update Your App**

In `hazardClassifier.js`:

```javascript
this.modelId = 'your-username/ocean-hazard-90percent'; // Change this
```

That's it!

---

## 💰 Costs

### **Free Option:**
- Google Colab: 12 hours/day free GPU
- Cost: $0

### **Paid Options:**
- Google Colab Pro: $10/month
- AWS EC2 p3.2xlarge: ~$3/hour × 2 hours = $6
- Azure NC6: ~$2/hour × 2 hours = $4

**Recommendation:** Start with Google Colab free tier!

---

## 🐛 Common Issues

### **Issue: Accuracy stuck at 70%**
**Fix:**
- Add more diverse training data
- Train for more epochs (50+)
- Reduce learning rate (1e-5)

### **Issue: Model overfitting**
**Fix:**
- More data augmentation
- Add dropout layers
- Early stopping

### **Issue: Out of memory**
**Fix:**
- Reduce batch size (16 instead of 32)
- Use gradient accumulation
- Enable fp16 training

---

## ✅ Summary

### **What Model We're Using:**
**Vision Transformer (ViT)**
- Pre-trained on 1.2 million ImageNet images
- 86 million parameters
- State-of-the-art for image classification
- Accuracy potential: 90-95%

### **How It Works:**
1. Image split into patches
2. Patches converted to embeddings
3. 12 transformer layers process them
4. Classification head outputs probabilities
5. Highest probability = detected hazard

### **To Get 90% Accuracy:**
1. Collect 9,000+ quality images
2. Use Vision Transformer model
3. Apply strong data augmentation
4. Train for 30-50 epochs
5. Use learning rate scheduling
6. Evaluate on diverse test set

### **Time & Cost:**
- **Data collection:** 1-2 weeks
- **Training time:** 2-4 hours (GPU)
- **Total cost:** $0-50

---

## 🎉 You're Ready!

Everything you need:
- ✅ Complete training code
- ✅ Model architecture explained
- ✅ Step-by-step guide
- ✅ 90% accuracy strategies
- ✅ Deployment instructions

**Start collecting your data and train your own 90%+ accuracy model!** 🚀🌊

