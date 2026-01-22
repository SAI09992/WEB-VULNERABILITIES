"use client";

import React, { useState, useEffect } from "react";
import { Shield, Search, FileText, AlertTriangle, CheckCircle, Clock, Globe, History, Trash2, LogOut, User, Calendar, BarChart3, Brain, Zap, Wrench, Code, Target, Activity, TrendingUp, Lock, Rocket } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { SupabaseService } from "@/lib/supabaseService";
import { RouteGuard } from "@/components/RouteGuard";
import ScheduledScans from "@/components/ScheduledScans";
import ComparisonReport from "@/components/ComparisonReport";
import AIRemediationModal from "@/components/AIRemediationModal";
import ContextualRiskModal from "@/components/ContextualRiskModal";
import ThreatIntelligenceModal from "@/components/ThreatIntelligenceModal";
import PredictiveAnalyticsModal from "@/components/PredictiveAnalyticsModal";
import ZeroTrustModal from "@/components/ZeroTrustModal";
import AdvancedSecurityModal from "@/components/AdvancedSecurityModal";

interface ScanResult {
  id: string;
  url: string;
  timestamp: Date;
  status: 'scanning' | 'completed' | 'error';
  vulnerabilities: {
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    location: string;
    remediation?: {
      title: string;
      description: string;
      steps: string[];
      codeExample?: string;
      priority: 'high' | 'medium' | 'low';
      difficulty: 'easy' | 'medium' | 'hard';
      estimatedTime: string;
    };
  }[];
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  securityScore: {
    score: number;
    grade: string;
    color: string;
    description: string;
  };
  certificateInfo?: {
    isValid: boolean;
    issuer: string;
    validFrom: string;
    validTo: string;
    daysUntilExpiry: number;
    keySize: number;
    algorithm: string;
  };
  phishingDetection?: {
    is_phishing: boolean;
    confidence: number;
    probability: number;
    risk_level: string;
  };
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [phishingResult, setPhishingResult] = useState<{
    is_phishing: boolean;
    confidence: number;
    probability: number;
    risk_level: string;
    indicators?: any[];
    suspicious_elements?: string[];
    legitimate_elements?: string[];
    recommendations?: string[];
    ai_insights?: any;
    technical_details?: any;
  } | null>(null);

  // Debug phishing result state changes
  useEffect(() => {
    console.log('🔄 Phishing result state changed:', phishingResult);
  }, [phishingResult]);
  const [isAnalyzingPhishing, setIsAnalyzingPhishing] = useState(false);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [activeTab, setActiveTab] = useState<'scan' | 'history' | 'scheduled'>('scan');
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonUrl, setComparisonUrl] = useState('');
  const [selectedScans, setSelectedScans] = useState<string[]>([]);
  const [urlValidation, setUrlValidation] = useState<{
    isValid: boolean;
    isLive: boolean;
    error?: string;
    isValidating: boolean;
  }>({ isValid: false, isLive: false, isValidating: false });
  const [showAIRemediation, setShowAIRemediation] = useState(false);
  const [selectedVulnerability, setSelectedVulnerability] = useState<any>(null);
  const [showContextualRisk, setShowContextualRisk] = useState(false);
  const [selectedRiskVulnerability, setSelectedRiskVulnerability] = useState<any>(null);
  const [showThreatIntelligence, setShowThreatIntelligence] = useState(false);
  const [selectedThreatVulnerability, setSelectedThreatVulnerability] = useState<any>(null);
  const [showPredictiveAnalytics, setShowPredictiveAnalytics] = useState(false);
  const [showZeroTrustScan, setShowZeroTrustScan] = useState(false);
  const [showAdvancedSecurity, setShowAdvancedSecurity] = useState(false);
  
  useEffect(() => {
    console.log('🔍 showAdvancedSecurity changed:', showAdvancedSecurity);
  }, [showAdvancedSecurity]);
  const { user, logout } = useAuth();

  // Load scan history from Supabase on component mount
  useEffect(() => {
    // Skip loading scan history if Advanced Security modal is open to prevent interference
    if (showAdvancedSecurity) {
      console.log('⏸️ Skipping scan history load - Advanced Security modal is open');
      return;
    }
    
    const loadScanHistory = async () => {
      if (user) {
        try {
          const history = await SupabaseService.getScanResults(user.uid);
          const formattedHistory = history.map((scan: any) => ({
            ...scan,
            timestamp: new Date(scan.timestamp)
          }));
          setScanHistory(formattedHistory);
        } catch (error) {
          console.error('Error loading scan history:', error);
        }
      }
    };
    loadScanHistory();
  }, [user, showAdvancedSecurity]);

  // Save scan history to localStorage whenever it changes
  useEffect(() => {
    // Skip localStorage save if Advanced Security modal is open to prevent interference
    if (showAdvancedSecurity) {
      console.log('⏸️ Skipping localStorage save - Advanced Security modal is open');
      return;
    }
    
    if (typeof window !== 'undefined' && scanHistory.length > 0) {
      localStorage.setItem('threatlens-scan-history', JSON.stringify(scanHistory));
    }
  }, [scanHistory, showAdvancedSecurity]);

  // URL validation effect - PROPER VALIDATION
  useEffect(() => {
    // Skip validation if Advanced Security modal is open to prevent interference
    if (showAdvancedSecurity) {
      console.log('⏸️ Skipping URL validation - Advanced Security modal is open');
      return;
    }
    
    if (!url) {
      setUrlValidation({ isValid: false, isLive: false, isValidating: false });
      return;
    }

    // Normalize URL - add https:// if no protocol is specified
    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    // Basic URL format validation
    try {
      const urlObj = new URL(normalizedUrl);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        setUrlValidation({ 
          isValid: false, 
          isLive: false, 
          error: 'URL must use HTTP or HTTPS protocol',
          isValidating: false 
        });
        return;
      }
    } catch {
      setUrlValidation({ 
        isValid: false, 
        isLive: false, 
        error: 'Invalid URL format',
        isValidating: false 
      });
      return;
    }

    // Debounce URL validation
    const timeoutId = setTimeout(async () => {
      setUrlValidation(prev => ({ ...prev, isValidating: true }));
      
      try {
        const response = await fetch('/api/validate-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: normalizedUrl })
        });
        
        const result = await response.json();
        console.log('URL validation result:', result);
        
        setUrlValidation({
          isValid: result.isValid,
          isLive: result.isLive,
          error: result.error,
          isValidating: false
        });
      } catch (error) {
        console.error('URL validation error:', error);
        setUrlValidation({
          isValid: false,
          isLive: false,
          error: 'Unable to validate URL',
          isValidating: false
        });
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [url, showAdvancedSecurity]);

  const handleScan = async () => {
    if (!url) return;
    
    // Normalize URL - add https:// if no protocol is specified
    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }
    
    setIsScanning(true);
    // Generate a proper UUID for the scan
    const generateUUID = () => {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    };

    const scanId = generateUUID();
    console.log('Generated scan ID:', scanId);
    
    const newScan: ScanResult = {
      id: scanId,
      url: normalizedUrl,
      timestamp: new Date(),
      status: 'scanning',
      vulnerabilities: [],
      summary: { total: 0, critical: 0, high: 0, medium: 0, low: 0 },
      securityScore: { score: 0, grade: 'N/A', color: 'gray', description: 'Validating URL...' }
    };
    
    setScanResults(prev => [newScan, ...prev]);
    
    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Scan API error:', errorData);
        throw new Error(errorData.error || 'Scan failed');
      }
      
      const result = await response.json();
      console.log('Scan API result:', result);
      console.log('Vulnerabilities:', result.vulnerabilities);
      console.log('Summary:', result.summary);
      console.log('Security Score:', result.securityScore);
      
      const completedScan = { ...newScan, ...result, status: 'completed' as const };
      console.log('Completed scan:', completedScan);
      
      setScanResults(prev => 
        prev.map(scan => 
          scan.id === newScan.id 
            ? completedScan
            : scan
        )
      );
      
      // Save to Supabase and update local history
      if (user) {
        try {
          const savedResult = await SupabaseService.saveScanResult({
            user_id: user.uid,
            url: completedScan.url,
            timestamp: completedScan.timestamp.toISOString(),
            vulnerabilities: completedScan.vulnerabilities,
            summary: completedScan.summary,
            security_score: completedScan.securityScore,
            certificate_info: completedScan.certificateInfo
          });
          
          if (!savedResult) {
            console.log('Scan result not saved to database (tables may not exist yet)');
          } else {
            console.log('Scan result saved successfully to database');
          }
        } catch (error) {
          console.error('Error saving scan to database:', error);
        }
      }
      
      // Add to local scan history
      setScanHistory(prev => [completedScan, ...prev.slice(0, 49)]); // Keep last 50 scans
    } catch (error) {
      console.error('Scan error details:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Error message:', errorMessage);
      
      setScanResults(prev => 
        prev.map(scan => 
          scan.id === newScan.id 
            ? { 
                ...scan, 
                status: 'error' as const,
                securityScore: { 
                  score: 0, 
                  grade: 'ERROR', 
                  color: 'red', 
                  description: errorMessage 
                }
              }
            : scan
        )
      );
    } finally {
      setIsScanning(false);
    }
  };

  const analyzePhishing = async () => {
    if (!url.trim()) {
      console.log('❌ No URL provided for phishing analysis');
      return;
    }

    console.log('🔍 Starting Enhanced AI Phishing Analysis for:', url.trim());
    console.log('🔍 URL validation state:', urlValidation);
    console.log('🔍 isAnalyzingPhishing state:', isAnalyzingPhishing);
    
    setIsAnalyzingPhishing(true);
    setPhishingResult(null);

    try {
      // Normalize URL - add https:// if no protocol is specified
      let normalizedUrl = url.trim();
      if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }
      
      console.log('🔍 Normalized URL for phishing analysis:', normalizedUrl);
      
      const response = await fetch('/api/phishing-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl })
      });

      const result = await response.json();
      console.log('📊 Enhanced Phishing API response:', result);

      if (result.success) {
        console.log('✅ Setting enhanced phishing result:', result.analysis);
        // Convert enhanced analysis to expected format
        setPhishingResult({
          is_phishing: result.analysis.isPhishing,
          confidence: result.analysis.confidence,
          probability: result.analysis.riskScore,
          risk_level: result.analysis.riskLevel,
          indicators: result.analysis.indicators,
          suspicious_elements: result.analysis.suspiciousElements,
          legitimate_elements: result.analysis.legitimateElements,
          recommendations: result.analysis.recommendations,
          ai_insights: result.analysis.aiInsights,
          technical_details: result.analysis.technicalDetails
        });
      } else {
        console.error('❌ Enhanced phishing analysis error:', result.error);
        setPhishingResult({
          is_phishing: false,
          confidence: 0,
          probability: 0,
          risk_level: 'Unknown'
        });
      }
    } catch (error) {
      console.error('❌ Phishing analysis error:', error);
      setPhishingResult({
        is_phishing: false,
        confidence: 0,
        probability: 0,
        risk_level: 'Unknown'
      });
    } finally {
      setIsAnalyzingPhishing(false);
      console.log('🏁 Phishing analysis completed');
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getScoreColor = (color: string) => {
    switch (color) {
      case 'green': return 'text-green-600 bg-green-50 border-green-200';
      case 'blue': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'yellow': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'orange': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'red': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const handleScanSelection = (scanId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedScans(prev => [...prev, scanId]);
    } else {
      setSelectedScans(prev => prev.filter(id => id !== scanId));
    }
  };

  const handleCompareScans = (url: string) => {
    if (selectedScans.length < 1) {
      alert('Please select at least 1 scan to compare');
      return;
    }
    console.log('=== COMPARISON DEBUG ===');
    console.log('Selected scans:', selectedScans);
    console.log('URL passed:', url);
    console.log('User ID:', user?.uid);
    console.log('Setting comparison URL to:', url);
    setComparisonUrl(url);
    setShowComparison(true);
  };

  const closeComparison = () => {
    setShowComparison(false);
    setSelectedScans([]);
    setComparisonUrl('');
  };

  const generateReport = async (scan: ScanResult) => {
    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: scan.url,
          timestamp: scan.timestamp.toISOString(),
          vulnerabilities: scan.vulnerabilities,
          summary: scan.summary,
          securityScore: scan.securityScore,
          certificateInfo: scan.certificateInfo
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `threatlens-report-${scan.url.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        console.error('Failed to generate report');
      }
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const clearHistory = () => {
    setScanHistory([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('threatlens-scan-history');
    }
  };

  const deleteScanFromHistory = async (scanId: string) => {
    if (user) {
      try {
        await SupabaseService.deleteScanResult(scanId, user.uid);
        setScanHistory(prev => prev.filter(scan => scan.id !== scanId));
      } catch (error) {
        console.error('Error deleting scan:', error);
      }
    }
  };

  const loadScanFromHistory = (scan: ScanResult) => {
    setScanResults(prev => [scan, ...prev]);
    setShowHistory(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const debugDatabase = async () => {
    try {
      const response = await fetch('/api/debug-scans');
      const result = await response.json();
      console.log('=== DATABASE DEBUG INFO ===');
      console.log('Debug result:', result);
      
      if (result.success) {
        alert(`Database Debug:\n\nUsers: ${result.debug.totalUsers}\nScans: ${result.debug.totalScans}\n\nCheck console for details.`);
      } else {
        alert(`Database Error: ${result.error}\n\nCheck console for details.`);
      }
    } catch (error) {
      console.error('Debug error:', error);
      alert('Debug failed - check console for details.');
    }
  };

  return (
    <RouteGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="header-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-cyan-400" />
              <h1 className="text-2xl font-bold text-white">ThreatLens</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={debugDatabase}
                className="px-3 py-1 text-sm font-medium text-cyan-300 hover:text-cyan-400 transition-colors"
                title="Debug Database"
              >
                Debug DB
              </button>
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveTab('scan')}
                  className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                    activeTab === 'scan'
                      ? 'bg-cyan-400 text-slate-900 shadow-sm'
                      : 'text-cyan-300 hover:bg-cyan-400/20'
                  }`}
                >
                  <Search className="h-4 w-4" />
                  <span>Scan</span>
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                    activeTab === 'history'
                      ? 'bg-cyan-400 text-slate-900 shadow-sm'
                      : 'text-cyan-300 hover:bg-cyan-400/20'
                  }`}
                >
                  <History className="h-4 w-4" />
                  <span>History ({scanHistory.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('scheduled')}
                  className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                    activeTab === 'scheduled'
                      ? 'bg-cyan-400 text-slate-900 shadow-sm'
                      : 'text-cyan-300 hover:bg-cyan-400/20'
                  }`}
                >
                  <Calendar className="h-4 w-4" />
                  <span>Scheduled</span>
                </button>
              </div>
              
              {user && (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 px-3 py-2 text-sm font-semibold text-cyan-200 bg-cyan-400/20 rounded-lg">
                    <User className="h-4 w-4" />
                    <span>{user.email}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-cyan-200 hover:text-red-300 hover:bg-red-400/20 rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-white/50 rounded-t-3xl mt-4 shadow-lg">
        {/* Tab Content */}
        {activeTab === 'scan' && (
          <>
            {/* Hero Section */}
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold security-gradient mb-4">
                Secure Your Web Applications
              </h2>
              <p className="text-xl text-slate-700 mb-8 max-w-3xl mx-auto">
                Professional vulnerability scanning for SMBs and developers. Detect SQL injection, XSS, 
                and other security flaws with detailed reports.
              </p>
            </div>

        {/* URL Input Section */}
        <div className="url-input-section p-8 mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <label htmlFor="url" className="block text-sm font-medium text-slate-700 mb-2">
                Website URL
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-500" />
                <input
                  id="url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className={`w-full pl-10 pr-12 py-3 border-2 rounded-xl focus:ring-4 focus:ring-blue-200 focus:border-blue-500 transition-all ${
                    urlValidation.isValidating 
                      ? 'border-yellow-400' 
                      : urlValidation.isValid && urlValidation.isLive
                      ? 'border-green-500'
                      : urlValidation.isValid
                      ? 'border-blue-400'
                      : url && !urlValidation.isValid
                      ? 'border-red-500'
                      : 'border-slate-300'
                  }`}
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  {urlValidation.isValidating ? (
                    <Clock className="h-5 w-5 text-yellow-500 animate-spin" />
                  ) : urlValidation.isValid && urlValidation.isLive ? (
                    <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  ) : url && !urlValidation.isValid ? (
                    <div className="h-5 w-5 rounded-full bg-red-500 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">✕</span>
                    </div>
                  ) : null}
                </div>
              </div>
              
              {/* Validation feedback */}
              {url && (
                <div className="mt-2 text-sm">
                  {urlValidation.isValidating ? (
                    <span className="text-yellow-600 dark:text-yellow-400 flex items-center">
                      <Clock className="h-4 w-4 mr-1 animate-spin" />
                      Validating URL...
                    </span>
                  ) : urlValidation.isValid && urlValidation.isLive ? (
                    <span className="text-green-600 dark:text-green-400 flex items-center">
                      <div className="h-4 w-4 mr-1 rounded-full bg-green-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✓</span>
                      </div>
                      Website is live and ready for scanning
                    </span>
                  ) : urlValidation.error && !urlValidation.isValid ? (
                    <span className="text-red-600 dark:text-red-400 flex items-center">
                      <div className="h-4 w-4 mr-1 rounded-full bg-red-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✕</span>
                      </div>
                      {urlValidation.error}
                    </span>
                  ) : urlValidation.error && urlValidation.isValid ? (
                    <span className="text-yellow-600 dark:text-yellow-400 flex items-center">
                      <div className="h-4 w-4 mr-1 rounded-full bg-yellow-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">!</span>
                      </div>
                      {urlValidation.error}
                    </span>
                  ) : null}
                </div>
              )}
            </div>
            <div className="flex items-center lg:items-start space-x-4">
        <button
          onClick={handleScan}
          disabled={!url || isScanning || !urlValidation.isValid || !urlValidation.isLive}
          className="w-full lg:w-auto px-8 py-3 security-button disabled:bg-slate-400 text-white font-medium flex items-center justify-center space-x-2 lg:mt-6"
        >
                {isScanning ? (
                  <>
                    <Clock className="h-5 w-5 animate-spin" />
                    <span>Scanning...</span>
                  </>
                ) : (
                  <>
                    <Search className="h-5 w-5" />
                    <span>Start Scan</span>
                  </>
                )}
              </button>
              
              <button
                onClick={analyzePhishing}
                disabled={!url || isAnalyzingPhishing}
                className="w-full lg:w-auto px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-400 text-white font-medium flex items-center justify-center space-x-2 lg:mt-6 rounded-lg"
              >
                {isAnalyzingPhishing ? (
                  <>
                    <Brain className="h-5 w-5 animate-pulse" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Zap className="h-5 w-5" />
                    <span>AI Phishing Check</span>
                  </>
                )}
              </button>
              
              <button
                onClick={() => {
                  console.log('🔒 Zero Trust button clicked');
                  console.log('🔒 URL:', url);
                  console.log('🔒 showZeroTrustScan state:', showZeroTrustScan);
                  
                  // Normalize URL before opening modal
                  let normalizedUrl = url.trim();
                  if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
                    normalizedUrl = 'https://' + normalizedUrl;
                  }
                  console.log('🔒 Normalized URL for Zero Trust:', normalizedUrl);
                  
                  setShowZeroTrustScan(true);
                }}
                disabled={!url}
                className="w-full lg:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-medium flex items-center justify-center space-x-2 lg:mt-6 rounded-lg transition-colors"
              >
                <Lock className="h-5 w-5" />
                <span>Zero-Trust Scan</span>
              </button>
              
              <button
                onClick={() => setShowAdvancedSecurity(true)}
                disabled={!url}
                className="w-full lg:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:bg-slate-400 text-white font-medium flex items-center justify-center space-x-2 lg:mt-6 rounded-lg transition-colors"
              >
                <Rocket className="h-5 w-5" />
                <span>Advanced Security Suite</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scan Results */}
        {scanResults.length > 0 && (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-slate-900">Scan Results</h3>
            {scanResults.map((scan) => (
              <div key={scan.id} className="bg-white security-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <h4 className="text-lg font-semibold text-slate-900">{scan.url}</h4>
                    {scan.status === 'scanning' && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                        Scanning...
                      </span>
                    )}
                    {scan.status === 'completed' && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                        Completed
                      </span>
                    )}
                    {scan.status === 'error' && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                        Error
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-500">
                    {scan.timestamp.toLocaleString()}
                  </div>
                </div>

                {scan.status === 'completed' && (
                  <>
                    {/* Security Score */}
                    <div className="mb-6">
                      <div className={`flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 p-6 rounded-xl border-2 ${getScoreColor(scan.securityScore.color)}`}>
                        <div className="text-center">
                          <div className="text-4xl font-bold">{scan.securityScore.score}</div>
                          <div className="text-sm opacity-75">Score</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-bold">{scan.securityScore.grade}</div>
                          <div className="text-sm opacity-75">Grade</div>
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                          <div className="text-lg font-semibold mb-1">Security Assessment</div>
                          <div className="text-sm opacity-75">{scan.securityScore.description}</div>
                        </div>
                        <Shield className="h-12 w-12 opacity-50" />
                      </div>
                    </div>

                    {/* Certificate Information */}
                    {scan.certificateInfo && (
                      <div className="mb-6">
                        <h4 className="text-lg font-semibold text-slate-900 mb-4">TLS Certificate Information</h4>
                        <div className="bg-slate-50 bg-white rounded-lg p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <div className="text-sm font-medium text-slate-600">Issuer</div>
                              <div className="text-slate-900">{scan.certificateInfo.issuer}</div>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-600">Status</div>
                              <div className={`font-medium ${scan.certificateInfo.isValid ? 'text-green-600' : 'text-red-600'}`}>
                                {scan.certificateInfo.isValid ? 'Valid' : 'Invalid'}
                              </div>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-600">Valid From</div>
                              <div className="text-slate-900">{scan.certificateInfo.validFrom}</div>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-600">Valid To</div>
                              <div className="text-slate-900">{scan.certificateInfo.validTo}</div>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-600">Days Until Expiry</div>
                              <div className={`font-medium ${
                                scan.certificateInfo.daysUntilExpiry <= 30 ? 'text-red-600' :
                                scan.certificateInfo.daysUntilExpiry <= 90 ? 'text-yellow-600' :
                                'text-green-600'
                              }`}>
                                {scan.certificateInfo.daysUntilExpiry} days
                              </div>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-600">Key Size</div>
                              <div className="text-slate-900">{scan.certificateInfo.keySize} bits</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
                      <div className="text-center p-4 bg-slate-50 bg-white rounded-lg">
                        <div className="text-2xl font-bold text-slate-900">{scan.summary.total}</div>
                        <div className="text-sm text-slate-600">Total</div>
                      </div>
                      <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">{scan.summary.critical}</div>
                        <div className="text-sm text-red-600">Critical</div>
                      </div>
                      <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">{scan.summary.high}</div>
                        <div className="text-sm text-orange-600">High</div>
                      </div>
                      <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div className="text-2xl font-bold text-yellow-600">{scan.summary.medium}</div>
                        <div className="text-sm text-yellow-600">Medium</div>
                      </div>
                      <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{scan.summary.low}</div>
                        <div className="text-sm text-blue-600">Low</div>
                      </div>
                    </div>

                    {/* Vulnerabilities */}
                    {scan.vulnerabilities.length > 0 ? (
                      <div className="space-y-3">
                        <h5 className="font-semibold text-slate-900">Vulnerabilities Found</h5>
                        {scan.vulnerabilities.map((vuln, index) => (
                          <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(vuln.severity)}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <AlertTriangle className="h-5 w-5" />
                                    <h6 className="font-semibold">{vuln.type}</h6>
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(vuln.severity)}`}>
                                      {vuln.severity.toUpperCase()}
                                    </span>
                                  </div>
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => {
                                        setSelectedVulnerability({
                                          type: vuln.type,
                                          severity: vuln.severity.toUpperCase(),
                                          description: vuln.description,
                                          url: scan.url
                                        });
                                        setShowAIRemediation(true);
                                      }}
                                      className="px-3 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1"
                                    >
                                      <Code className="h-3 w-3" />
                                      <span>AI Fix</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        setSelectedRiskVulnerability({
                                          vulnerabilityType: vuln.type,
                                          severity: vuln.severity.toUpperCase(),
                                          url: scan.url,
                                          path: new URL(scan.url).pathname,
                                          description: vuln.description
                                        });
                                        setShowContextualRisk(true);
                                      }}
                                      className="px-3 py-1 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-1"
                                    >
                                      <Target className="h-3 w-3" />
                                      <span>Risk</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        setSelectedThreatVulnerability({
                                          vulnerabilityType: vuln.type,
                                          description: vuln.description,
                                          url: scan.url
                                        });
                                        setShowThreatIntelligence(true);
                                      }}
                                      className="px-3 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1"
                                    >
                                      <Activity className="h-3 w-3" />
                                      <span>Threat</span>
                                    </button>
                                  </div>
                                </div>
                                <p className="text-sm mb-2">{vuln.description}</p>
                                <p className="text-xs opacity-75 mb-3">Location: {vuln.location}</p>
                                
                                {/* Remediation Section */}
                                {vuln.remediation && (
                                  <div className="mt-4 p-4 bg-slate-50 rounded-lg border-l-4 border-blue-500">
                                    <div className="flex items-center space-x-2 mb-3">
                                      <Wrench className="h-4 w-4 text-blue-600" />
                                      <h6 className="font-semibold text-slate-900">{vuln.remediation.title}</h6>
                                    </div>
                                    <p className="text-sm text-slate-700 mb-3">{vuln.remediation.description}</p>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                      <div className="text-center p-2 bg-white rounded border">
                                        <div className="text-xs text-slate-600">Priority</div>
                                        <div className={`text-sm font-semibold ${
                                          vuln.remediation.priority === 'high' ? 'text-red-600' :
                                          vuln.remediation.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                                        }`}>
                                          {vuln.remediation.priority.toUpperCase()}
                                        </div>
                                      </div>
                                      <div className="text-center p-2 bg-white rounded border">
                                        <div className="text-xs text-slate-600">Difficulty</div>
                                        <div className={`text-sm font-semibold ${
                                          vuln.remediation.difficulty === 'easy' ? 'text-green-600' :
                                          vuln.remediation.difficulty === 'medium' ? 'text-yellow-600' : 'text-red-600'
                                        }`}>
                                          {vuln.remediation.difficulty.toUpperCase()}
                                        </div>
                                      </div>
                                      <div className="text-center p-2 bg-white rounded border">
                                        <div className="text-xs text-slate-600">Time</div>
                                        <div className="text-sm font-semibold text-slate-900">{vuln.remediation.estimatedTime}</div>
                                      </div>
                                    </div>
                                    
                                    <div className="mb-4">
                                      <h6 className="font-semibold text-slate-900 mb-2">Steps to Fix:</h6>
                                      <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                                        {vuln.remediation.steps.map((step: string, stepIndex: number) => (
                                          <li key={stepIndex}>{step}</li>
                                        ))}
                                      </ol>
                                    </div>
                                    
                                    {vuln.remediation.codeExample && (
                                      <div className="mb-4">
                                        <h6 className="font-semibold text-slate-900 mb-2">Code Example:</h6>
                                        <pre className="bg-slate-800 text-green-400 p-3 rounded text-xs overflow-x-auto">
                                          <code>{vuln.remediation.codeExample}</code>
                                        </pre>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                        <p className="text-green-600 font-medium">No vulnerabilities found!</p>
                        <p className="text-slate-600 text-sm">Your website appears to be secure.</p>
                      </div>
                    )}

                    {/* Report Button */}
                    <div className="mt-6 flex justify-end">
                      <button 
                        onClick={() => { generateReport(scan); }}
                        className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <FileText className="h-4 w-4" />
                        <span>Generate Report</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Enhanced Phishing Detection Results */}
        {phishingResult ? (
          <div className="mt-8">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">🔍 Enhanced AI Phishing Analysis</h3>
            <div className="bg-white security-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Brain className="h-6 w-6 text-purple-600" />
                  <h4 className="text-lg font-semibold text-slate-900">Advanced Phishing Detection Results</h4>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  phishingResult.is_phishing 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {phishingResult.is_phishing ? '⚠️ Phishing Detected' : '✅ Legitimate'}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-900 mb-1">
                    {phishingResult.confidence}%
                  </div>
                  <div className="text-sm text-slate-600">AI Confidence</div>
                </div>
                
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-900 mb-1">
                    {phishingResult.probability}%
                  </div>
                  <div className="text-sm text-slate-600">Risk Score</div>
                </div>
                
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className={`text-2xl font-bold mb-1 ${
                    phishingResult.risk_level === 'CRITICAL' ? 'text-red-600' :
                    phishingResult.risk_level === 'HIGH' ? 'text-orange-600' :
                    phishingResult.risk_level === 'MEDIUM' ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {phishingResult.risk_level}
                  </div>
                  <div className="text-sm text-slate-600">Risk Level</div>
                </div>

                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-900 mb-1">
                    {phishingResult.indicators?.length || 0}
                  </div>
                  <div className="text-sm text-slate-600">Indicators</div>
                </div>
              </div>

              {/* AI Insights */}
              {phishingResult.ai_insights && (
                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                  <h5 className="font-semibold text-blue-900 mb-3 flex items-center space-x-2">
                    <Brain className="h-5 w-5" />
                    <span>AI Insights</span>
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-blue-700 font-medium">Overall Assessment:</span>
                      <p className="text-blue-800 mt-1">{phishingResult.ai_insights.overallAssessment}</p>
                    </div>
                    <div>
                      <span className="text-blue-700 font-medium">Pattern Match:</span>
                      <span className="text-blue-800 ml-2">{phishingResult.ai_insights.patternMatch}%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Detailed Indicators */}
              {phishingResult.indicators && phishingResult.indicators.length > 0 && (
                <div className="mt-6">
                  <h5 className="font-semibold text-slate-900 mb-3">Detailed Analysis Indicators</h5>
                  <div className="space-y-3">
                    {phishingResult.indicators.map((indicator: any, index: number) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <h6 className="font-medium text-gray-900">{indicator.name}</h6>
                          <div className={`px-2 py-1 text-xs font-medium rounded-full ${
                            indicator.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                            indicator.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                            indicator.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {indicator.riskLevel}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{indicator.description}</p>
                        <div className="text-xs text-gray-500">
                          <span className="font-medium">Score:</span> {indicator.score}/100 | 
                          <span className="font-medium ml-2">Confidence:</span> {indicator.confidence}%
                        </div>
                        {indicator.evidence && indicator.evidence.length > 0 && (
                          <div className="mt-2">
                            <span className="text-xs font-medium text-gray-600">Evidence:</span>
                            <ul className="text-xs text-gray-500 mt-1">
                              {indicator.evidence.map((evidence: string, i: number) => (
                                <li key={i} className="flex items-center space-x-1">
                                  <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                                  <span>{evidence}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suspicious Elements */}
              {phishingResult.suspicious_elements && phishingResult.suspicious_elements.length > 0 && (
                <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
                  <h5 className="font-semibold text-red-900 mb-2">⚠️ Suspicious Elements Detected</h5>
                  <ul className="text-sm text-red-800 space-y-1">
                    {phishingResult.suspicious_elements.map((element: string, index: number) => (
                      <li key={index} className="flex items-center space-x-2">
                        <span className="w-1 h-1 bg-red-600 rounded-full"></span>
                        <span>{element}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {phishingResult.recommendations && phishingResult.recommendations.length > 0 && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h5 className="font-semibold text-blue-900 mb-2">🛡️ Security Recommendations</h5>
                  <ul className="text-sm text-blue-800 space-y-1">
                    {phishingResult.recommendations.map((recommendation: string, index: number) => (
                      <li key={index} className="flex items-center space-x-2">
                        <span className="w-1 h-1 bg-blue-600 rounded-full"></span>
                        <span>{recommendation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technical Details */}
              {phishingResult.technical_details && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h5 className="font-semibold text-gray-900 mb-3">🔧 Technical Analysis</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">SSL Certificate:</span>
                      <span className={`ml-2 ${phishingResult.technical_details.sslCertificate ? 'text-green-600' : 'text-red-600'}`}>
                        {phishingResult.technical_details.sslCertificate ? '✅ Present' : '❌ Missing'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Domain Age:</span>
                      <span className="ml-2 text-gray-800">{phishingResult.technical_details.domainAge} days</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Typosquatting:</span>
                      <span className={`ml-2 ${phishingResult.technical_details.typosquatting ? 'text-red-600' : 'text-green-600'}`}>
                        {phishingResult.technical_details.typosquatting ? '⚠️ Detected' : '✅ Clean'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Homograph Attack:</span>
                      <span className={`ml-2 ${phishingResult.technical_details.homographAttack ? 'text-red-600' : 'text-green-600'}`}>
                        {phishingResult.technical_details.homographAttack ? '⚠️ Detected' : '✅ Clean'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8">
            <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
              <Brain className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-600 mb-2">No Phishing Analysis Yet</h3>
              <p className="text-slate-500">Click "AI Phishing Check" to analyze a URL for phishing threats</p>
              <div className="mt-4 text-sm text-slate-400">
                <p>Debug: phishingResult = {JSON.stringify(phishingResult)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-white security-card">
            <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Comprehensive Scanning</h3>
            <p className="text-slate-600">
              Detect SQL injection, XSS, CSRF, and other common web vulnerabilities.
            </p>
          </div>
          <div className="text-center p-6 bg-white security-card">
            <FileText className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Professional Reports</h3>
            <p className="text-slate-600">
              Generate detailed PDF reports with remediation recommendations.
            </p>
          </div>
          <div className="text-center p-6 bg-white security-card">
            <Clock className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Fast & Reliable</h3>
            <p className="text-slate-600">
              Quick scans with accurate results for SMBs and developers.
            </p>
          </div>
        </div>
          </>
        )}

        {activeTab === 'history' && (
          <div className="bg-white security-card p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Scan History</h2>
              {scanHistory.length >= 2 && selectedScans.length >= 2 && (
                <button
                  onClick={() => {
                    console.log('=== COMPARE BUTTON CLICKED ===');
                    console.log('scanHistory:', scanHistory);
                    console.log('selectedScans:', selectedScans);

                    // Validate that all selected scans exist in history
                    const selectedScanObjects = scanHistory.filter(scan => selectedScans.includes(scan.id));
                    
                    if (selectedScanObjects.length === 0) {
                        alert('No scans selected. Please select at least 1 scan to compare.');
                        return;
                    }

                    const commonUrl = selectedScanObjects[0]?.url;

                    console.log('Determined common URL for comparison:', commonUrl);
                    console.log('User ID for comparison:', user?.uid);

                    if (commonUrl && user?.uid) {
                      handleCompareScans(commonUrl);
                    } else {
                      alert('Could not determine a common URL or user ID for comparison.');
                    }
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>Compare Scans ({selectedScans.length})</span>
                </button>
              )}
              
              {scanHistory.length >= 3 && (
                <button
                  onClick={() => setShowPredictiveAnalytics(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>Predictive Analytics</span>
                </button>
              )}
            </div>
            {scanHistory.length === 0 ? (
              <div className="text-center py-12">
                <History className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">No scan history yet</p>
                <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
                  Your completed scans will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {scanHistory.map((scan) => {
                  console.log('Rendering scan:', { id: scan.id, url: scan.url });
                  return (
                  <div key={scan.id} className="bg-slate-50 bg-white rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        {scanHistory.length >= 2 && (
                          <input
                            type="checkbox"
                            checked={selectedScans.includes(scan.id)}
                            onChange={(e) => handleScanSelection(scan.id, e.target.checked)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900">{scan.url}</h3>
                          <p className="text-sm text-slate-600">
                            {scan.timestamp.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <div className="text-sm font-medium text-slate-900">
                            {scan.securityScore?.score || 0}/100
                          </div>
                          <div className="text-xs text-slate-600">
                            {scan.vulnerabilities?.length || 0} issues
                          </div>
                        </div>
                        <button
                          onClick={() => deleteScanFromHistory(scan.id)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => loadScanFromHistory(scan)}
                        className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'scheduled' && (
          <ScheduledScans />
        )}

        {/* Comparison Report Modal */}
        {showComparison && user && (
          <>
            {console.log('=== RENDERING COMPARISON MODAL ===')}
            {console.log('comparisonUrl:', comparisonUrl)}
            {console.log('selectedScans:', selectedScans)}
            {console.log('user.uid:', user.uid)}
            <ComparisonReport
              url={comparisonUrl}
              scanIds={selectedScans}
              userId={user.uid}
              onClose={closeComparison}
            />
          </>
        )}

        {/* AI Remediation Modal */}
        {showAIRemediation && selectedVulnerability && (
          <AIRemediationModal
            isOpen={showAIRemediation}
            onClose={() => {
              setShowAIRemediation(false);
              setSelectedVulnerability(null);
            }}
            vulnerability={selectedVulnerability}
            language="JavaScript"
            framework="Node.js"
          />
        )}

        {/* Contextual Risk Modal */}
        {showContextualRisk && selectedRiskVulnerability && (
          <ContextualRiskModal
            isOpen={showContextualRisk}
            onClose={() => {
              setShowContextualRisk(false);
              setSelectedRiskVulnerability(null);
            }}
            vulnerability={selectedRiskVulnerability}
          />
        )}

        {/* Threat Intelligence Modal */}
        {showThreatIntelligence && selectedThreatVulnerability && (
          <ThreatIntelligenceModal
            isOpen={showThreatIntelligence}
            onClose={() => {
              setShowThreatIntelligence(false);
              setSelectedThreatVulnerability(null);
            }}
            vulnerabilityType={selectedThreatVulnerability.vulnerabilityType}
            description={selectedThreatVulnerability.description}
            url={selectedThreatVulnerability.url}
          />
        )}

        {/* Predictive Analytics Modal */}
        {showPredictiveAnalytics && (
          <PredictiveAnalyticsModal
            isOpen={showPredictiveAnalytics}
            onClose={() => setShowPredictiveAnalytics(false)}
            scanHistory={scanHistory}
          />
        )}

        {/* Zero-Trust Scan Modal */}
        {showZeroTrustScan && (
          <ZeroTrustModal
            isOpen={showZeroTrustScan}
            onClose={() => setShowZeroTrustScan(false)}
            url={url.startsWith('http') ? url : `https://${url}`}
          />
        )}

        {/* Advanced Security Suite Modal */}
        <AdvancedSecurityModal
          key="advanced-security-modal"
          isOpen={showAdvancedSecurity}
          onClose={() => {
            console.log('🚪 Advanced Security Modal closing - PARENT COMPONENT');
            setShowAdvancedSecurity(false);
          }}
          url={url.startsWith('http') ? url : `https://${url}`}
        />
      </main>

    </div>
    </RouteGuard>
  );
}
