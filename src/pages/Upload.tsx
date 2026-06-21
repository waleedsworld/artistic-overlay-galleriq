
import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { achievementStorage } from "@/lib/achievement-storage";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import type { SubmissionData } from "@/types/api";

const Upload = () => {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get("type") as "ai" | "handdrawn" | null;

  useEffect(() => {
    document.title = "Upload Artwork - LGS JTI ART SUBMISSIONS";
  }, []);

  const [image, setImage] = useState<File | null>(null);
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState("");
  const [title, setTitle] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [submissionType] = useState<"ai" | "handdrawn" | null>(initialType);
  const [aiGenerator, setAiGenerator] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!initialType) {
      navigate('/');
    }
  }, [initialType, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image || !studentName || !grade || !title || !submissionType) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and select an image",
        variant: "destructive",
      });
      return;
    }

    if (submissionType === "ai" && (!aiGenerator || !aiPrompt)) {
      toast({
        title: "Missing AI Information",
        description: "Please provide the AI generator name and prompt used",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("image", image);
    
    const submissionData: SubmissionData = {
      studentName,
      grade,
      title,
      type: submissionType,
      ...(submissionType === "ai" ? { aiGenerator, aiPrompt } : {})
    };
    
    formData.append("datefield", JSON.stringify(submissionData));

    try {
      console.log('Uploading file:', image.name, 'Type:', image.type, 'Size:', image.size);
      const result = await api.uploadImage(formData);
      console.log('Upload result:', result);
      
      // Record achievement for the upload
      achievementStorage.recordUpload(submissionData);
      
      // Check if any achievements were unlocked
      const updatedAchievements = achievementStorage.updateAchievements();
      const newlyUnlocked = updatedAchievements.filter(a => a.unlockedAt && 
        new Date().getTime() - new Date(a.unlockedAt).getTime() < 5000);
      
      // Show success message
      toast({
        title: "Success!",
        description: "Your artwork has been uploaded successfully",
      });
      
      // Show achievement unlocked toasts if any
      newlyUnlocked.forEach(achievement => {
        setTimeout(() => {
          toast({
            title: "Achievement Unlocked!",
            description: `${achievement.name} (+${achievement.id === 1 ? 50 : achievement.id * 50} points)`,
            variant: "default",
          });
        }, 500);
      });
      
      navigate("/");
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: "There was an error uploading your artwork. Please ensure it's a valid image file.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        toast({
          title: "Invalid File Type",
          description: "Please select a valid image file",
          variant: "destructive",
        });
        e.target.value = '';
        return;
      }
      
      setImage(selectedFile);
      
      // Create a preview URL
      const newPreviewUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(newPreviewUrl);
      
      // Clean up previous preview URL if it exists
      return () => {
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }
      };
    }
  };

  if (!submissionType) {
    return null;
  }

  return (
    <div className="min-h-screen w-full">
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70 -z-10" />
      
      <div className="container max-w-2xl mx-auto px-4 py-16">
        <Link to="/" className="inline-flex items-center text-white hover:text-gray-300 mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-xl p-8"
        >
          <h1 className="text-3xl font-bold text-white mb-8">
            Submit {submissionType === "ai" ? "AI Generated" : "Hand Drawn"} Artwork
          </h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="studentName" className="block text-sm font-medium text-gray-200 mb-2">
                Student Name
              </label>
              <Input
                id="studentName"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="grade" className="block text-sm font-medium text-gray-200 mb-2">
                Grade
              </label>
              <Input
                id="grade"
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full"
                placeholder="e.g. Grade 11"
              />
            </div>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-200 mb-2">
                Artwork Title
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full"
                placeholder="Give your artwork a title"
              />
            </div>

            {submissionType === "ai" && (
              <>
                <div>
                  <label htmlFor="aiGenerator" className="block text-sm font-medium text-gray-200 mb-2">
                    AI Generator Used
                  </label>
                  <Input
                    id="aiGenerator"
                    type="text"
                    value={aiGenerator}
                    onChange={(e) => setAiGenerator(e.target.value)}
                    className="w-full"
                    placeholder="e.g. DALL-E, Midjourney"
                  />
                </div>
                <div>
                  <label htmlFor="aiPrompt" className="block text-sm font-medium text-gray-200 mb-2">
                    Prompt Used
                  </label>
                  <Textarea
                    id="aiPrompt"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="w-full"
                    placeholder="Enter the prompt used to generate the image"
                    rows={4}
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="image" className="block text-sm font-medium text-gray-200 mb-2">
                Upload Image
              </label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full"
              />
              
              {previewUrl && (
                <div className="mt-4 border border-gray-700 rounded-lg overflow-hidden bg-gray-800">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-full h-auto max-h-[300px] object-contain"
                  />
                </div>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isUploading || !image}
              aria-busy={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  Uploading...
                </>
              ) : (
                "Submit Artwork"
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Upload;
