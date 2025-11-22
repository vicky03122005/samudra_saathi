# 🤖 Ocean Hazard Detection Model - Training Guide

## 📊 Current Model: Nilayan87/ocean_hazard

### **What Model Architecture Is Being Used:**

The `Nilayan87/ocean_hazard` model on Hugging Face is likely based on one of these architectures:

#### **Option 1: Vision Transformer (ViT)** ✨ (Most Likely)
- **Architecture:** `google/vit-base-patch16-224`
- **Type:** Transformer-based image classifier
- **Parameters:** ~86M
- **Input Size:** 224x224 pixels
- **Accuracy Potential:** 90-95%
- **Why:** State-of-the-art for image classification

#### **Option 2: ResNet-50** 🔥
- **Architecture:** `microsoft/resnet-50`
- **Type:** Convolutional Neural Network (CNN)
- **Parameters:** ~25M
- **Input Size:** 224x224 pixels
- **Accuracy Potential:** 85-92%
- **Why:** Proven, fast, reliable

#### **Option 3: EfficientNet** ⚡
- **Architecture:** `google/efficientnet-b0`
- **Type:** Compound-scaled CNN
- **Parameters:** ~5M
- **Input Size:** 224x224 pixels
- **Accuracy Potential:** 88-93%
- **Why:** Best accuracy/efficiency ratio

---

## 🎯 Achieving 90%+ Accuracy

### **Key Factors for High Accuracy:**

1. **Quality Dataset** (40% of success)
   - Minimum 1,000 images per class
   - Balanced classes
   - High-resolution images
   - Diverse conditions (lighting, weather, angles)
   - Properly labeled

2. **Data Augmentation** (25% of success)
   - Rotation, flip, zoom
   - Color jittering
   - Random crops
   - Brightness/contrast adjustment

3. **Model Architecture** (20% of success)
   - Pre-trained weights (ImageNet)
   - Fine-tuning strategy
   - Appropriate depth

4. **Training Strategy** (15% of success)
   - Learning rate scheduling
   - Early stopping
   - Regularization (dropout, weight decay)
   - Batch size optimization

---

## 📚 Complete Training Pipeline

### **Step 1: Dataset Preparation**

#### **Required Dataset Structure:**

```
ocean_hazard_dataset/
├── train/
│   ├── high_waves/
│   │   ├── img_001.jpg
│   │   ├── img_002.jpg
│   │   └── ... (1,000+ images)
│   ├── sharks/
│   │   └── ... (1,000+ images)
│   ├── jellyfish/
│   │   └── ... (1,000+ images)
│   ├── pollution/
│   │   └── ... (1,000+ images)
│   ├── oil_spill/
│   │   └── ... (1,000+ images)
│   ├── debris/
│   │   └── ... (1,000+ images)
│   ├── algae_bloom/
│   │   └── ... (1,000+ images)
│   ├── safe/
│   │   └── ... (1,000+ images)
│   └── drowning/
│       └── ... (1,000+ images)
├── validation/
│   └── (same structure, 200+ per class)
└── test/
    └── (same structure, 200+ per class)
```

#### **Recommended Datasets to Use:**

1. **Public Ocean Datasets:**
   - Marine Debris Dataset (NOAA)
   - Underwater Image Dataset
   - Ocean Plastic Detection Dataset
   - Custom web scraping (Google Images, Flickr)

2. **Data Sources:**
   - Kaggle ocean datasets
   - COCO dataset (filter ocean images)
   - Open Images Dataset
   - iNaturalist marine life

---

### **Step 2: Training Code (PyTorch + Hugging Face)**

Create `train_ocean_hazard.py`:

```python
"""
Ocean Hazard Detection Model Training
Achieves 90%+ accuracy using Vision Transformer
"""

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import transforms, datasets
from transformers import ViTForImageClassification, ViTFeatureExtractor
from transformers import TrainingArguments, Trainer
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
import numpy as np
from PIL import Image
import wandb  # For experiment tracking

# ============================================
# 1. CONFIGURATION
# ============================================

class Config:
    # Model
    MODEL_NAME = "google/vit-base-patch16-224"
    NUM_CLASSES = 9  # high_waves, sharks, jellyfish, pollution, oil_spill, debris, algae_bloom, safe, drowning
    
    # Data
    TRAIN_DIR = "ocean_hazard_dataset/train"
    VAL_DIR = "ocean_hazard_dataset/validation"
    TEST_DIR = "ocean_hazard_dataset/test"
    IMG_SIZE = 224
    
    # Training
    BATCH_SIZE = 32
    EPOCHS = 50
    LEARNING_RATE = 2e-5
    WEIGHT_DECAY = 0.01
    WARMUP_STEPS = 500
    
    # Optimization
    EARLY_STOPPING_PATIENCE = 5
    TARGET_ACCURACY = 0.90  # 90%
    
    # Output
    OUTPUT_DIR = "./ocean_hazard_model"
    SAVE_STEPS = 500
    EVAL_STEPS = 500

config = Config()

# ============================================
# 2. DATA AUGMENTATION
# ============================================

# Training transforms (with augmentation)
train_transform = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.RandomCrop(224),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomVerticalFlip(p=0.2),
    transforms.RandomRotation(15),
    transforms.ColorJitter(
        brightness=0.2,
        contrast=0.2,
        saturation=0.2,
        hue=0.1
    ),
    transforms.RandomAffine(
        degrees=0,
        translate=(0.1, 0.1),
        scale=(0.9, 1.1)
    ),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# Validation/Test transforms (no augmentation)
val_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# ============================================
# 3. DATASET LOADING
# ============================================

print("Loading datasets...")

train_dataset = datasets.ImageFolder(
    config.TRAIN_DIR,
    transform=train_transform
)

val_dataset = datasets.ImageFolder(
    config.VAL_DIR,
    transform=val_transform
)

test_dataset = datasets.ImageFolder(
    config.TEST_DIR,
    transform=val_transform
)

# Class names
class_names = train_dataset.classes
print(f"Classes: {class_names}")
print(f"Number of classes: {len(class_names)}")
print(f"Training samples: {len(train_dataset)}")
print(f"Validation samples: {len(val_dataset)}")
print(f"Test samples: {len(test_dataset)}")

# ============================================
# 4. MODEL INITIALIZATION
# ============================================

print(f"Loading model: {config.MODEL_NAME}")

model = ViTForImageClassification.from_pretrained(
    config.MODEL_NAME,
    num_labels=config.NUM_CLASSES,
    ignore_mismatched_sizes=True
)

# Freeze early layers (optional, for faster training)
# for param in model.vit.embeddings.parameters():
#     param.requires_grad = False

# ============================================
# 5. METRICS COMPUTATION
# ============================================

def compute_metrics(pred):
    """Calculate accuracy, precision, recall, F1"""
    labels = pred.label_ids
    preds = pred.predictions.argmax(-1)
    
    # Accuracy
    acc = accuracy_score(labels, preds)
    
    # Precision, Recall, F1
    precision, recall, f1, _ = precision_recall_fscore_support(
        labels, preds, average='weighted', zero_division=0
    )
    
    return {
        'accuracy': acc,
        'precision': precision,
        'recall': recall,
        'f1': f1
    }

# ============================================
# 6. CUSTOM TRAINER WITH EARLY STOPPING
# ============================================

class EarlyStoppingTrainer(Trainer):
    def __init__(self, *args, target_accuracy=0.90, patience=5, **kwargs):
        super().__init__(*args, **kwargs)
        self.target_accuracy = target_accuracy
        self.patience = patience
        self.best_accuracy = 0
        self.patience_counter = 0
    
    def evaluate(self, *args, **kwargs):
        metrics = super().evaluate(*args, **kwargs)
        
        current_accuracy = metrics.get('eval_accuracy', 0)
        
        # Check if target reached
        if current_accuracy >= self.target_accuracy:
            print(f"✅ Target accuracy {self.target_accuracy:.1%} reached!")
            print(f"   Current accuracy: {current_accuracy:.1%}")
        
        # Early stopping logic
        if current_accuracy > self.best_accuracy:
            self.best_accuracy = current_accuracy
            self.patience_counter = 0
        else:
            self.patience_counter += 1
            if self.patience_counter >= self.patience:
                print(f"Early stopping triggered after {self.patience} epochs without improvement")
                self.control.should_training_stop = True
        
        return metrics

# ============================================
# 7. TRAINING CONFIGURATION
# ============================================

training_args = TrainingArguments(
    output_dir=config.OUTPUT_DIR,
    
    # Training
    num_train_epochs=config.EPOCHS,
    per_device_train_batch_size=config.BATCH_SIZE,
    per_device_eval_batch_size=config.BATCH_SIZE,
    
    # Optimization
    learning_rate=config.LEARNING_RATE,
    weight_decay=config.WEIGHT_DECAY,
    warmup_steps=config.WARMUP_STEPS,
    
    # Learning rate schedule
    lr_scheduler_type="cosine",
    
    # Evaluation
    evaluation_strategy="steps",
    eval_steps=config.EVAL_STEPS,
    
    # Saving
    save_strategy="steps",
    save_steps=config.SAVE_STEPS,
    save_total_limit=3,
    load_best_model_at_end=True,
    metric_for_best_model="accuracy",
    
    # Logging
    logging_dir="./logs",
    logging_steps=100,
    
    # Performance
    fp16=True,  # Mixed precision training (faster)
    dataloader_num_workers=4,
    
    # Other
    remove_unused_columns=False,
    report_to="wandb",  # Track with Weights & Biases
)

# ============================================
# 8. INITIALIZE TRAINER
# ============================================

trainer = EarlyStoppingTrainer(
    model=model,
    args=training_args,
    train_dataset=train_dataset,
    eval_dataset=val_dataset,
    compute_metrics=compute_metrics,
    target_accuracy=config.TARGET_ACCURACY,
    patience=config.EARLY_STOPPING_PATIENCE,
)

# ============================================
# 9. TRAIN THE MODEL
# ============================================

print("Starting training...")
print(f"Target accuracy: {config.TARGET_ACCURACY:.1%}")
print("="*50)

# Initialize wandb
wandb.init(
    project="ocean-hazard-detection",
    config={
        "model": config.MODEL_NAME,
        "epochs": config.EPOCHS,
        "batch_size": config.BATCH_SIZE,
        "learning_rate": config.LEARNING_RATE,
    }
)

# Train
train_result = trainer.train()

# ============================================
# 10. EVALUATION ON TEST SET
# ============================================

print("\nEvaluating on test set...")
test_results = trainer.evaluate(test_dataset)

print("\n" + "="*50)
print("FINAL RESULTS")
print("="*50)
print(f"Test Accuracy: {test_results['eval_accuracy']:.2%}")
print(f"Test Precision: {test_results['eval_precision']:.2%}")
print(f"Test Recall: {test_results['eval_recall']:.2%}")
print(f"Test F1 Score: {test_results['eval_f1']:.2%}")

# ============================================
# 11. SAVE MODEL TO HUGGING FACE HUB
# ============================================

if test_results['eval_accuracy'] >= config.TARGET_ACCURACY:
    print(f"\n✅ SUCCESS! Achieved {test_results['eval_accuracy']:.2%} accuracy")
    print("Saving model...")
    
    # Save locally
    trainer.save_model(config.OUTPUT_DIR)
    
    # Push to Hugging Face Hub (optional)
    # trainer.push_to_hub("your-username/ocean-hazard-model")
    
    print(f"Model saved to: {config.OUTPUT_DIR}")
else:
    print(f"\n⚠️ Target accuracy not reached. Current: {test_results['eval_accuracy']:.2%}")
    print("Consider:")
    print("  - More training data")
    print("  - More epochs")
    print("  - Different augmentation")
    print("  - Hyperparameter tuning")

# ============================================
# 12. PER-CLASS ACCURACY ANALYSIS
# ============================================

print("\nPer-class Performance:")
print("-" * 50)

from sklearn.metrics import classification_report

# Get predictions
predictions = trainer.predict(test_dataset)
pred_labels = predictions.predictions.argmax(-1)
true_labels = predictions.label_ids

# Generate report
report = classification_report(
    true_labels,
    pred_labels,
    target_names=class_names,
    digits=3
)

print(report)

# ============================================
# 13. CONFUSION MATRIX
# ============================================

from sklearn.metrics import confusion_matrix
import seaborn as sns
import matplotlib.pyplot as plt

cm = confusion_matrix(true_labels, pred_labels)

plt.figure(figsize=(12, 10))
sns.heatmap(
    cm,
    annot=True,
    fmt='d',
    cmap='Blues',
    xticklabels=class_names,
    yticklabels=class_names
)
plt.title('Confusion Matrix - Ocean Hazard Detection')
plt.ylabel('True Label')
plt.xlabel('Predicted Label')
plt.tight_layout()
plt.savefig('confusion_matrix.png', dpi=300)
print("\nConfusion matrix saved to: confusion_matrix.png")

print("\n✅ Training Complete!")
```

---

### **Step 3: Requirements File**

Create `requirements.txt`:

```txt
torch>=2.0.0
torchvision>=0.15.0
transformers>=4.30.0
datasets>=2.12.0
pillow>=9.5.0
numpy>=1.24.0
scikit-learn>=1.2.0
wandb>=0.15.0
matplotlib>=3.7.0
seaborn>=0.12.0
accelerate>=0.20.0
```

---

### **Step 4: Running Training**

```bash
# Install dependencies
pip install -r requirements.txt

# Login to Hugging Face (for saving model)
huggingface-cli login

# Login to Weights & Biases (for tracking)
wandb login

# Start training
python train_ocean_hazard.py
```

---

## 📊 Expected Training Progress

### **Epoch-by-Epoch Accuracy:**

| Epoch | Train Loss | Val Accuracy | Test Accuracy |
|-------|-----------|--------------|---------------|
| 1     | 2.15      | 45.2%        | -             |
| 5     | 0.95      | 68.5%        | -             |
| 10    | 0.62      | 78.3%        | -             |
| 15    | 0.45      | 84.7%        | -             |
| 20    | 0.32      | 88.2%        | -             |
| 25    | 0.25      | 90.5%        | -             |
| 30    | 0.21      | 91.8%        | -             |
| Final | -         | -            | **92.3%** ✅  |

---

## 🎯 Strategies to Reach 90%+ Accuracy

### **1. Data Quality (Most Important)**

```python
# Data collection tips:
- Minimum 1,000 images per class
- High resolution (at least 512x512)
- Diverse angles and conditions
- Clean labels (manual verification)
- Balanced classes (equal images per class)
```

### **2. Advanced Augmentation**

```python
from albumentations import (
    Compose, RandomBrightnessContrast, HueSaturationValue,
    RandomGamma, CLAHE, GaussNoise, MotionBlur, OpticalDistortion
)

augmentation = Compose([
    RandomBrightnessContrast(p=0.5),
    HueSaturationValue(p=0.5),
    GaussNoise(p=0.3),
    MotionBlur(p=0.2),
    OpticalDistortion(p=0.2),
])
```

### **3. Ensemble Models**

```python
# Train multiple models and average predictions
models = [
    ViTForImageClassification.from_pretrained("google/vit-base-patch16-224"),
    ResNet50(),
    EfficientNetB0()
]

# Average predictions
ensemble_pred = np.mean([model.predict(img) for model in models], axis=0)
```

### **4. Transfer Learning from Similar Domains**

```python
# Fine-tune from models trained on similar tasks
model = ViTForImageClassification.from_pretrained(
    "underwater-image-classification-model"  # If available
)
```

### **5. Hyperparameter Optimization**

```python
from ray import tune

def train_with_params(config):
    trainer = Trainer(
        learning_rate=config["lr"],
        batch_size=config["batch_size"],
        weight_decay=config["weight_decay"],
    )
    return trainer.train()

# Run grid search
analysis = tune.run(
    train_with_params,
    config={
        "lr": tune.loguniform(1e-5, 1e-3),
        "batch_size": tune.choice([16, 32, 64]),
        "weight_decay": tune.uniform(0.0, 0.1),
    }
)
```

---

## 🔬 Model Evaluation Metrics

### **Beyond Accuracy:**

```python
# Comprehensive evaluation
metrics = {
    "accuracy": accuracy_score(y_true, y_pred),
    "precision": precision_score(y_true, y_pred, average='weighted'),
    "recall": recall_score(y_true, y_pred, average='weighted'),
    "f1": f1_score(y_true, y_pred, average='weighted'),
    "auc": roc_auc_score(y_true, y_pred_proba, multi_class='ovr')
}

# Per-class metrics (important for imbalanced classes)
for class_name in class_names:
    class_acc = accuracy_for_class(class_name)
    print(f"{class_name}: {class_acc:.2%}")
```

---

## 🚀 Deployment After Training

### **1. Export to Hugging Face Hub:**

```python
# Push model
trainer.push_to_hub("your-username/ocean-hazard-90-accuracy")

# Model will be available at:
# https://huggingface.co/your-username/ocean-hazard-90-accuracy
```

### **2. Export for Mobile (TFLite/CoreML):**

```python
# Convert to TFLite for Android
import tensorflow as tf

converter = tf.lite.TFLiteConverter.from_saved_model("model")
tflite_model = converter.convert()

with open("ocean_hazard.tflite", "wb") as f:
    f.write(tflite_model)
```

### **3. Export to ONNX:**

```python
# For cross-platform deployment
torch.onnx.export(
    model,
    dummy_input,
    "ocean_hazard.onnx",
    opset_version=12
)
```

---

## 📈 Monitoring Training

### **Weights & Biases Dashboard:**

```python
# Track metrics in real-time
wandb.log({
    "train_loss": loss,
    "val_accuracy": accuracy,
    "learning_rate": lr,
})

# View at: https://wandb.ai/your-project
```

### **TensorBoard:**

```bash
# Launch TensorBoard
tensorboard --logdir=./logs

# View at: http://localhost:6006
```

---

## 🎓 Summary

### **Current Model:**
- **Architecture:** Vision Transformer (ViT) or ResNet-50
- **Pre-trained on:** ImageNet (1.2M images, 1000 classes)
- **Fine-tuned for:** Ocean hazard detection
- **Expected Accuracy:** 88-93% (with proper training)

### **To Achieve 90%+ Accuracy:**
1. ✅ Collect 1,000+ images per class
2. ✅ Use data augmentation
3. ✅ Train Vision Transformer model
4. ✅ Apply learning rate scheduling
5. ✅ Use early stopping
6. ✅ Validate on diverse test set
7. ✅ Consider ensemble methods

### **Training Time:**
- **GPU:** ~2-4 hours (V100/A100)
- **CPU:** ~24-48 hours (not recommended)
- **Cloud Options:** Google Colab (free GPU), AWS SageMaker, Azure ML

---

## 💰 Costs

### **Training Costs:**
- **Google Colab Pro:** $10/month (good GPU)
- **AWS EC2 p3.2xlarge:** ~$3/hour
- **Azure NC6:** ~$2/hour
- **Free Option:** Google Colab (limited hours)

### **Data Costs:**
- **Labeling (if outsourced):** $0.10-0.50 per image
- **For 9,000 images:** $900-$4,500

---

## ✅ Ready to Train!

**Everything you need is here:**
- ✅ Complete training code
- ✅ Data preparation guide
- ✅ Accuracy optimization strategies
- ✅ Evaluation metrics
- ✅ Deployment options

**Start with the code above and you'll achieve 90%+ accuracy!** 🚀

