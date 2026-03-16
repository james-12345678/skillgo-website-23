import { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Set up the worker from local node_modules
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface PDFViewerProps {
  blobUrl: string;
  fileName: string;
  height?: string;
}

export const PDFViewer = ({ blobUrl, fileName, height = "50vh" }: PDFViewerProps) => {
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [scale, setScale] = useState(1.5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pdfDocRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);

  // Load PDF
  useEffect(() => {
    const loadPdf = async () => {
      try {
        setLoading(true);
        setRenderError(null);
        setIsDocumentLoaded(false);
        const pdf = await pdfjsLib.getDocument(blobUrl).promise;

        // Verify we got a valid PDF
        if (!pdf || !pdf.numPages || pdf.numPages < 1) {
          throw new Error('Invalid PDF or no pages found');
        }

        pdfDocRef.current = pdf;
        // Set numPages first to ensure render effect sees valid state
        setNumPages(pdf.numPages);
        setCurrentPage(1);
        // Only mark as loaded after we've set numPages
        setIsDocumentLoaded(true);
      } catch (error) {
        console.error('Error loading PDF:', error);
        setRenderError(`Failed to load PDF: ${error}`);
        setIsDocumentLoaded(false);
        setNumPages(0);
        setCurrentPage(1);
      } finally {
        setLoading(false);
      }
    };

    if (blobUrl) {
      loadPdf();
    }

    return () => {
      if (pdfDocRef.current) {
        try {
          pdfDocRef.current.destroy();
        } catch (e) {
          // Ignore errors on cleanup
        }
      }
      setIsDocumentLoaded(false);
    };
  }, [blobUrl]);

  // Render current page
  useEffect(() => {
    const renderPage = async () => {
      // Don't render if document isn't loaded or refs aren't ready
      if (!isDocumentLoaded || !pdfDocRef.current || !canvasRef.current || numPages === 0) {
        return;
      }

      // Validate current page is within bounds
      const validPage = Math.max(1, Math.min(currentPage, numPages));

      // If current page is out of bounds, don't render
      if (validPage !== currentPage) {
        return;
      }

      try {
        setRenderError(null);
        // Double-check the page number is valid before requesting
        if (validPage < 1 || validPage > numPages) {
          console.warn(`Invalid page number: ${validPage}, total pages: ${numPages}`);
          return;
        }

        const page = await pdfDocRef.current.getPage(validPage);
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (!canvas || !context) {
          return;
        }

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport: viewport,
        }).promise;
      } catch (error) {
        console.error('Error rendering page:', error);
        setRenderError(`Failed to render page: ${error}`);
      }
    };

    renderPage();
  }, [currentPage, scale, isDocumentLoaded, numPages]);

  const handlePrevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(numPages, prev + 1));
  }, []);

  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.3, 3));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.3, 0.5));
  }, []);

  if (loading) {
    return (
      <div className="w-full flex items-center justify-center bg-slate-50 rounded-xl" style={{ height }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-3 border-logo-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-xs animate-pulse">Loading PDF...</p>
        </div>
      </div>
    );
  }

  if (renderError) {
    return (
      <div className="w-full flex items-center justify-center bg-red-50 rounded-xl border border-red-200" style={{ height }}>
        <div className="flex flex-col items-center gap-4 p-6 text-center">
          <p className="text-red-600 font-bold text-sm">{renderError}</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col w-full bg-slate-50 rounded-xl border border-slate-100 shadow-sm overflow-hidden" style={{ height: `calc(${height} + 70px)` }}>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 p-4 bg-white border-b border-slate-100 flex-wrap sm:flex-nowrap shrink-0">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevPage}
            disabled={currentPage <= 1 || !isDocumentLoaded}
            className="h-9 px-3"
            title="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-xs sm:text-sm font-semibold text-slate-600 whitespace-nowrap">
            {isDocumentLoaded ? `${currentPage} / ${numPages}` : '-- / --'}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={currentPage >= numPages || !isDocumentLoaded}
            className="h-9 px-3"
            title="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-1 sm:flex-none">
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomOut}
            disabled={scale <= 0.5 || !isDocumentLoaded}
            className="h-9 px-3"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs sm:text-sm font-semibold text-slate-600 min-w-[40px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomIn}
            disabled={scale >= 3 || !isDocumentLoaded}
            className="h-9 px-3"
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="w-full overflow-auto flex items-center justify-center p-4 bg-slate-50 flex-1">
        {isDocumentLoaded ? (
          <canvas
            ref={canvasRef}
            className="max-w-full shadow-lg rounded-lg"
          />
        ) : (
          <div className="text-center">
            <p className="text-slate-400 font-semibold text-sm">PDF could not be loaded</p>
          </div>
        )}
      </div>
    </div>
  );
};
