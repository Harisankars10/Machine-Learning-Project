# House Price Prediction (Full-Stack AI)

A complete full-stack AI-powered house price prediction system using Flask, scikit-learn, React, Tailwind CSS, Recharts, and Framer Motion.

## Features
- Multi-model training: Linear Regression, Logistic Regression, Decision Tree Regressor, Random Forest Regressor
- Flask REST API with CORS, validation, error handling, prediction history, and report generation
- React dashboard with dark/light mode, animations, glassmorphism cards, and responsive layout
- CSV dataset upload endpoint and frontend upload flow
- Real-time predictions and model recommendation system
- Metrics tracking: Accuracy, MAE, MSE, RMSE, R2
- Generated ML visuals: confusion matrix, feature importance chart, model comparison graph

## Project Structure
```text
house-price-prediction/
├── backend/
│   ├── app.py
│   ├── train_model.py
│   ├── models/
│   ├── dataset/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── vite.config.js
└── README.md
```

## Backend Setup
1. Open terminal in `backend/`
2. Create environment:
   - `python -m venv .venv`
   - `.venv\Scripts\activate`
3. Install dependencies:
   - `pip install -r requirements.txt`
4. Train models:
   - `python train_model.py`
5. Start API:
   - `python app.py`

API URL: `http://127.0.0.1:5000`

### Python Version Note
Use Python `3.11` or `3.12` for easiest install of `scikit-learn` wheels. Python `3.13` may fail on some systems due to missing binary dependencies.

## Frontend Setup
1. Open terminal in `frontend/`
2. Install dependencies:
   - `npm install`
3. Run dev server:
   - `npm run dev`

Frontend URL: `http://127.0.0.1:5173`

## Dataset Setup
The backend expects these columns:
- `area`
- `bedrooms`
- `bathrooms`
- `floors`
- `parking`
- `location`
- `furnishing status`
- `price`

If the dataset is missing or has an invalid schema, `train_model.py` auto-generates a valid dataset.

## API Documentation

### Health
- `GET /`

### Prediction
- `POST /predict/linear`
- `POST /predict/logistic`
- `POST /predict/decisiontree`
- `POST /predict/randomforest`

Sample payload:
```json
{
  "area": 2500,
  "bedrooms": 4,
  "bathrooms": 3,
  "floors": 2,
  "parking": 2,
  "location": "suburban",
  "furnishing status": "semi-furnished"
}
```

### Analytics
- `GET /metrics`
- `GET /history`
- `GET /report`

### Dataset Upload
- `POST /upload-dataset` (multipart/form-data, field name `file`)

## Generated ML Artifacts
After training, these files are generated in `backend/models/`:
- `linear_regression.pkl`
- `logistic_regression.pkl`
- `decision_tree.pkl`
- `random_forest.pkl`
- `label_encoders.pkl`
- `metrics.json`
- `feature_importance.png`
- `model_comparison.png`
- `confusion_matrix.png`

## Screenshots
Add screenshots in this section:
- Home Page
- Prediction Page
- Analytics Dashboard
- About Models Page

## Deployment
### Backend
- Use Gunicorn for production:
  - `gunicorn app:app`
- Deploy on Render, Railway, AWS, Azure, or GCP.

### Frontend
- Build app:
  - `npm run build`
- Deploy `frontend/dist` to Vercel, Netlify, or static hosting.
- Set environment variable:
  - `VITE_API_BASE_URL=https://your-backend-url`
