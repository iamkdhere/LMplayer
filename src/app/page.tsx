"use client";

import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import FileSelector from "@/components/FileSelector";
import Player from "@/components/Player";

export default function Home() {
  const [activeView, setActiveView] = useState<"selector" | "player">("selector");
  const [filesList, setFilesList] = useState<File[]>([]);
  const [currentFile, setCurrentFile] = useState<File | undefined>(undefined);
  
  // Ref to hold object URLs for cleanup only when files are removed or component unmounts
  const urlsRef = useRef<Map<File, string>>(new Map());
  
  const [currentUrl, setCurrentUrl] = useState<string | undefined>();

  // Ensure currentFile exists if there are files
  useEffect(() => {
    if (filesList.length === 0) {
      setCurrentFile(undefined);
      setActiveView("selector");
    } else if (!currentFile || !filesList.includes(currentFile)) {
      setCurrentFile(filesList[0]);
    }
  }, [filesList, currentFile]);

  // Manage URLs for files
  useEffect(() => {
    const urls = urlsRef.current;
    
    // Create URLs for new files
    filesList.forEach((file) => {
      if (!urls.has(file)) {
        urls.set(file, URL.createObjectURL(file));
      }
    });

    // Cleanup URLs for removed files
    Array.from(urls.keys()).forEach((file) => {
      if (!filesList.includes(file)) {
        const url = urls.get(file);
        if (url) URL.revokeObjectURL(url);
        urls.delete(file);
      }
    });
    
    if (currentFile && urls.has(currentFile)) {
      setCurrentUrl(urls.get(currentFile));
    } else {
      setCurrentUrl(undefined);
    }
  }, [filesList, currentFile]);

  // Cleanup all URLs on unmount
  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((url) => {
        URL.revokeObjectURL(url);
      });
      urls.clear();
    };
  }, []);

  return (
    <>
      <nav className="pt-3 px-3 relative z-10">
        <Navbar
          isFileSelector={activeView === "selector"}
          filesList={filesList}
          setFilesList={setFilesList}
          setCurrentFile={setCurrentFile}
        />
      </nav>

      <main className="flex justify-center items-center min-w-full min-h-[calc(100vh-60px)] bg-stone-950 overflow-hidden relative">
        <AnimatePresence>
          {activeView === "selector" && (
            <motion.div
              key="selector"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="absolute w-full h-full flex justify-center items-center p-5 z-10"
            >
              <FileSelector
                initialFiles={filesList}
                setFilesList={setFilesList}
                setIsFileSelector={(val) => setActiveView(val ? "selector" : "player")}
                className="w-full sm:w-xl md:w-2xl lg:w-3xl xl:w-4xl bg-stone-950"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {currentFile && currentUrl && (
          <motion.div
            initial={false}
            animate={{ 
              opacity: activeView === "player" ? 1 : 0, 
              scale: activeView === "player" ? 1 : 0.95,
              pointerEvents: activeView === "player" ? "auto" : "none"
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute w-full h-full flex justify-center items-center p-5 z-0"
          >
            <Player file={currentFile} fileUrl={currentUrl} className="w-full h-full" />
          </motion.div>
        )}
      </main>
    </>
  );
}
