import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle2, AlertCircle, X } from 'lucide-react';

const ImageUpload = () => {
  const [images, setImages] = useState([]); // [{file, previewUrl, type}]
  const [uploadStatus, setUploadStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [results, setResults] = useState(null);

  const handleFileChange = (event, type) => {
    const files = Array.from(event.target.files);

    files.forEach(file => {
      const fileReader = new FileReader();
      fileReader.onload = () => {
        setImages(prev => [...prev, { file, type, previewUrl: fileReader.result }]);
      };
      fileReader.readAsDataURL(file);
    });

    setUploadStatus('');
    setResults(null);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (images.length === 0) {
      setUploadStatus("error:Please select at least one image (Front + Back recommended)!");
      return;
    }

    const formData = new FormData();
    images.forEach(img => {
      formData.append("files", img.file);
      formData.append("types", img.type);
    });

    const token = localStorage.getItem("token");
    const headers = { Authorization: token ? `Bearer ${token}` : "" };

    try {
      setIsUploading(true);

      // Step 1: Upload Images
      setUploadStatus("Step 1: Uploading & checking image quality...");
      const uploadRes = await axios.post("http://127.0.0.1:8000/upload/", formData, {
        headers: { ...headers, "Content-Type": "multipart/form-data" },
      });
      const scanId = uploadRes.data.scan_id;

      // Step 2: OCR Analysis
      setUploadStatus(`Step 2: Analyzing ${images.length} product labels with AI... (This may take a minute)`);
      await axios.post(`http://127.0.0.1:8000/process_ocr/${scanId}`, {}, { headers });

      // Step 3: Run Validation Rules
      setUploadStatus("Step 3: Checking Legal Metrology compliance...");
      const compRes = await axios.post(`http://127.0.0.1:8000/check_compliance/${scanId}`, {}, { headers });

      setUploadStatus(`Success! Analysis complete.`);
      setResults(compRes.data.results);

    } catch (error) {
      console.error("Upload workflow failed", error);
      const detail = error.response?.data?.detail || "Analysis failed. Please try again.";
      setUploadStatus(`error:${detail}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Instructions Panel */}
      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
        <h4 style={{ color: 'white', fontWeight: '500', marginBottom: '8px', fontSize: '0.95rem' }}>📸 Capture Guidelines:</h4>
        <ul style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <li>Minimum 2 images (Front + Back) are highly recommended for best accuracy.</li>
          <li>Labels clear ah, straight ah, light adequate ah irukanum.</li>
          <li>Avoid flash glare directly on the text.</li>
        </ul>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div style={{ padding: '16px', border: '1px dashed var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
          <h4 style={{ color: 'white', marginBottom: '8px' }}>Front Label</h4>
          <label className="btn-secondary" style={{ cursor: 'pointer', padding: '6px 12px', display: 'inline-block', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', color: 'white' }}>
            + Add Photo
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleFileChange(e, 'front')} style={{ display: 'none' }} />
          </label>
        </div>
        <div style={{ padding: '16px', border: '1px dashed var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
          <h4 style={{ color: 'white', marginBottom: '8px' }}>Back Label</h4>
          <label className="btn-secondary" style={{ cursor: 'pointer', padding: '6px 12px', display: 'inline-block', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', color: 'white' }}>
            + Add Photo
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleFileChange(e, 'back')} style={{ display: 'none' }} />
          </label>
        </div>
        <div style={{ padding: '16px', border: '1px dashed var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
          <h4 style={{ color: 'white', marginBottom: '8px' }}>Side / Other</h4>
          <label className="btn-secondary" style={{ cursor: 'pointer', padding: '6px 12px', display: 'inline-block', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', color: 'white' }}>
            + Add Photo
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleFileChange(e, 'side')} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {images.length > 0 && (
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '16px' }}>
          {images.map((img, idx) => (
            <div key={idx} style={{ position: 'relative', width: '120px', height: '120px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <img src={img.previewUrl} alt={img.type} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', bottom: 0, width: '100%', background: 'rgba(0,0,0,0.7)', color: 'white', textAlign: 'center', fontSize: '0.75rem', padding: '4px' }}>
                {img.type.toUpperCase()}
              </div>
              <button onClick={() => removeImage(idx)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(239,68,68,0.9)', border: 'none', borderRadius: '50%', padding: '4px', cursor: 'pointer', color: 'white' }}>
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
        <div style={{ flex: 1 }}>
          {uploadStatus && !uploadStatus.startsWith('error:') && (
            <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontSize: '0.95rem' }}>
              <CheckCircle2 size={18} />
              <span style={{ fontWeight: '500' }}>{uploadStatus}</span>
            </div>
          )}
          {uploadStatus && uploadStatus.startsWith('error:') && (
            <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontSize: '0.95rem' }}>
              <AlertCircle size={18} />
              <span style={{ fontWeight: '500' }}>{uploadStatus.replace('error:', '')}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleUpload}
          disabled={images.length === 0 || isUploading}
          className="btn-primary"
          style={{ opacity: (images.length === 0 || isUploading) ? 0.5 : 1, minWidth: '180px', padding: '12px 24px', background: 'var(--accent-primary)', color: 'white', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {isUploading ? 'Processing All...' : 'Submit & Scan'}
        </button>
      </div>

      {results && (
        <div className="animate-fade-in" style={{ marginTop: '32px', border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontWeight: '500', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>Compliance Results</h3>
          </div>
          <div style={{ padding: '8px 24px' }}>
            {Object.entries(results).map(([field, resData], idx, arr) => {
              const status = typeof resData === 'object' ? resData.status : resData;
              const remarks = typeof resData === 'object' ? resData.remarks : '';
              const isPass = status === 'pass';
              const isIssue = status === 'issue';
              return (
                <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px 0', borderBottom: idx !== arr.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ textTransform: 'capitalize', color: 'white', fontWeight: '500', fontSize: '0.95rem' }}>{field.replace('_', ' ')}</span>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      background: isPass ? 'rgba(52, 211, 153, 0.1)' : (isIssue ? 'rgba(250, 204, 21, 0.1)' : 'rgba(239, 68, 68, 0.1)'),
                      color: isPass ? '#34d399' : (isIssue ? '#facc15' : '#ef4444'),
                      border: isPass ? '1px solid rgba(52, 211, 153, 0.2)' : (isIssue ? '1px solid rgba(250, 204, 21, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)')
                    }}>
                      {isPass ? '✅ Pass' : (isIssue ? '⚠️ Format Issue' : '❌ Missing')}
                    </span>
                  </div>
                  {remarks && <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{remarks.includes('API:') ? remarks.split('API:')[0] : remarks}</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
