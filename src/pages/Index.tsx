
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Image, Star, Award, Rocket, CheckCircle, Wand2, ChevronLeft, ChevronRight, ArrowRight, Loader2, Calendar, Filter, Sparkles, BookOpen, Trophy, Target, Gift, Flame, Compass, Users, Palette, Heart, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import { parseImageData } from "@/lib/utils";
import { achievementStorage, type UserAchievement, type UserStats } from "@/lib/achievement-storage";
import { useFavorites } from "@/hooks/use-favorites";
import { useExperiment } from "@/hooks/use-experiment";
import { heroCtaExperiment } from "@/lib/experiments";
import type { ImageRecord } from "@/types/api";
import useEmblaCarousel from 'embla-carousel-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";

const inspirationArtworks = [{
  id: 1,
  title: "Innocence Under Siege",
  artist: "Waleed Ajmal",
  grade: "Grade IS2A",
  imageUrl: "https://i.ibb.co/Fk1fHsXF/0-0.jpg"
}, {
  id: 2,
  title: "Duty and Destruction",
  artist: "Shaheer Afzal",
  grade: "Grade IS2A",
  imageUrl: "https://i.ibb.co/m5JPMRGm/0-3-3.jpg"
}, {
  id: 3,
  title: "Honor in the Arena",
  artist: "Mansoor Ahmed Toor",
  grade: "Grade IS2A",
  imageUrl: "https://i.ibb.co/vv1LQqZw/0-1.jpg"
}];

const features = [{
  icon: <Image className="w-6 h-6 text-primary" />,
  title: "Showcase Your Art",
  description: "Share your creative work with the school community"
}, {
  icon: <Star className="w-6 h-6 text-primary" />,
  title: "Get Recognition",
  description: "Have your artwork featured in our curated gallery"
}, {
  icon: <Award className="w-6 h-6 text-primary" />,
  title: "Win Awards",
  description: "Outstanding artworks receive special recognition"
}, {
  icon: <Rocket className="w-6 h-6 text-primary" />,
  title: "Inspire Others",
  description: "Your art can inspire fellow students to create"
}];

const LoadingScreen = () => (
  <div
    className="fixed inset-0 bg-black/90 flex items-center justify-center z-50"
    role="status"
    aria-live="polite"
  >
    <div className="text-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" aria-hidden="true" />
      <p className="text-white text-lg">Loading Art Gallery...</p>
    </div>
  </div>
);

const CompareStylesView = ({
  aiArtworks,
  handDrawnArtworks
}: {
  aiArtworks: ImageRecord[];
  handDrawnArtworks: ImageRecord[];
}) => {
  const [selectedAiIndex, setSelectedAiIndex] = useState(0);
  const [selectedHandDrawnIndex, setSelectedHandDrawnIndex] = useState(0);

  const handleNextAi = () => {
    if (selectedAiIndex < aiArtworks.length - 1) {
      setSelectedAiIndex(selectedAiIndex + 1);
    }
  };

  const handlePrevAi = () => {
    if (selectedAiIndex > 0) {
      setSelectedAiIndex(selectedAiIndex - 1);
    }
  };

  const handleNextHandDrawn = () => {
    if (selectedHandDrawnIndex < handDrawnArtworks.length - 1) {
      setSelectedHandDrawnIndex(selectedHandDrawnIndex + 1);
    }
  };

  const handlePrevHandDrawn = () => {
    if (selectedHandDrawnIndex > 0) {
      setSelectedHandDrawnIndex(selectedHandDrawnIndex - 1);
    }
  };

  if (aiArtworks.length === 0 || handDrawnArtworks.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        <p>Not enough submissions to compare. We need at least one AI and one hand-drawn artwork.</p>
      </div>
    );
  }

  const aiArtwork = aiArtworks[selectedAiIndex];
  const handDrawnArtwork = handDrawnArtworks[selectedHandDrawnIndex];
  const aiDetails = parseImageData(aiArtwork.datefield);
  const handDrawnDetails = parseImageData(handDrawnArtwork.datefield);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* AI Artwork */}
      <div className="relative">
        <h3 className="text-xl font-semibold text-white mb-4">AI Generated</h3>
        <div className="aspect-[4/3] overflow-hidden rounded-xl relative">
          <img
            src={api.getImageById(aiArtwork.id)}
            alt={aiDetails.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h4 className="text-lg font-semibold text-white">{aiDetails.title}</h4>
              <p className="text-gray-300">{aiDetails.studentName} - {aiDetails.grade}</p>
            </div>
          </div>
        </div>
        <div className="flex justify-between mt-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handlePrevAi}
            disabled={selectedAiIndex === 0}
            aria-label="Previous AI artwork"
            className="h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-sm text-gray-400">
            {selectedAiIndex + 1} / {aiArtworks.length}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleNextAi}
            disabled={selectedAiIndex === aiArtworks.length - 1}
            aria-label="Next AI artwork"
            className="h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-50"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Hand Drawn Artwork */}
      <div className="relative">
        <h3 className="text-xl font-semibold text-white mb-4">Hand Drawn</h3>
        <div className="aspect-[4/3] overflow-hidden rounded-xl relative">
          <img
            src={api.getImageById(handDrawnArtwork.id)}
            alt={handDrawnDetails.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h4 className="text-lg font-semibold text-white">{handDrawnDetails.title}</h4>
              <p className="text-gray-300">{handDrawnDetails.studentName} - {handDrawnDetails.grade}</p>
            </div>
          </div>
        </div>
        <div className="flex justify-between mt-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handlePrevHandDrawn}
            disabled={selectedHandDrawnIndex === 0}
            aria-label="Previous hand drawn artwork"
            className="h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-sm text-gray-400">
            {selectedHandDrawnIndex + 1} / {handDrawnArtworks.length}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleNextHandDrawn}
            disabled={selectedHandDrawnIndex === handDrawnArtworks.length - 1}
            aria-label="Next hand drawn artwork"
            className="h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-50"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

// FavoriteButton
//
// Heart toggle used both on gallery cards and inside the lightbox. It is a
// controlled reflection of the persisted favorites set: the filled/red state
// comes straight from useFavorites, so toggling it anywhere updates every
// instance at once. stopPropagation keeps a click on the heart from also
// triggering the card's image-open handler.
const FavoriteButton = ({
  id,
  className = ""
}: {
  id: string;
  className?: string;
}) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(id);

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={active}
      className={`h-9 w-9 rounded-full bg-black/50 text-white hover:bg-black/70 ${className}`}
      onClick={(e) => {
        e.stopPropagation();
        toggleFavorite(id);
      }}
    >
      <Heart className={`h-5 w-5 transition-colors ${active ? "fill-red-500 text-red-500" : "text-white"}`} />
    </Button>
  );
};

const ArtworkGrid = ({
  submissions,
  title
}: {
  submissions: ImageRecord[];
  title: string;
}) => {
  const [selectedImage, setSelectedImage] = useState<ImageRecord | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [showAll, setShowAll] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps'
  });

  const displayedSubmissions = showAll ? submissions : submissions.slice(0, 6);

  const handleImageSelect = (submission: ImageRecord) => {
    const index = submissions.findIndex(s => s.id === submission.id);
    setSelectedIndex(index);
    setSelectedImage(submission);
  };

  const handleNext = () => {
    if (selectedIndex < submissions.length - 1) {
      setSelectedIndex(selectedIndex + 1);
      setSelectedImage(submissions[selectedIndex + 1]);
    }
  };

  const handlePrevious = () => {
    if (selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
      setSelectedImage(submissions[selectedIndex - 1]);
    }
  };

  // With search/favorite filtering upstream a grid can legitimately end up
  // empty; show a friendly note instead of a blank carousel row.
  if (submissions.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-white mb-6">{title}</h2>
        <div className="text-center text-gray-400 py-10 border border-dashed border-gray-700 rounded-xl">
          No artworks match your filters here.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-12">
        <h2 className="text-3xl font-bold text-white">{title}</h2>
        {submissions.length > 6 && (
          <Button 
            variant="ghost" 
            className="text-primary hover:text-primary/90"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'Show Less' : 'View All'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {displayedSubmissions.map((submission) => {
            const details = parseImageData(submission.datefield);
            return (
              <motion.div
                key={submission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative cursor-pointer flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-4 first:pl-0"
                onClick={() => handleImageSelect(submission)}
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <img
                    src={api.getImageById(submission.id)}
                    alt={details.title}
                    loading="lazy"
                    decoding="async"
                    className="object-cover w-full h-full transform transition-transform duration-500 group-hover:scale-110"
                  />
                  {/* Quick favorite toggle — always visible so it works on touch
                      devices where there is no hover state. */}
                  <FavoriteButton id={submission.id} className="absolute top-3 right-3 z-10" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-4 h-4 text-primary" />
                        <p className="text-sm text-primary">{details.grade}</p>
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-1">{details.title}</h3>
                      <p className="text-gray-300">{details.studentName}</p>
                      {details.type === "ai" && (
                        <div className="mt-2 text-sm text-gray-400">
                          <p>AI: {details.aiGenerator}</p>
                          <p className="truncate">Prompt: {details.aiPrompt}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Navigation Dots */}
      {!showAll && submissions.length > 3 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Scroll to previous artworks"
            className="h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70"
            onClick={() => {
              if (emblaApi) emblaApi.scrollPrev();
            }}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Scroll to next artworks"
            className="h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70"
            onClick={() => {
              if (emblaApi) emblaApi.scrollNext();
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Image Dialog */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden bg-black/90">
          {selectedImage && (
            <div className="relative">
              <img
                src={api.getImageById(selectedImage.id)}
                alt={parseImageData(selectedImage.datefield).title}
                className="w-full h-full object-contain max-h-[80vh]"
              />
              
              {/* Navigation Buttons */}
              <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevious();
                  }}
                  disabled={selectedIndex === 0}
                  aria-label="View previous artwork"
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  disabled={selectedIndex === submissions.length - 1}
                  aria-label="View next artwork"
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </div>

              {/* Favorite the artwork straight from the enlarged view. */}
              <FavoriteButton id={selectedImage.id} className="absolute top-3 right-3 z-10 h-10 w-10" />

              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
                <h3 className="text-xl font-semibold text-white mb-1">
                  {parseImageData(selectedImage.datefield).title}
                </h3>
                <p className="text-gray-300">
                  {parseImageData(selectedImage.datefield).studentName} - {parseImageData(selectedImage.datefield).grade}
                </p>
                {parseImageData(selectedImage.datefield).type === "ai" && (
                  <div className="mt-2 text-sm text-gray-400">
                    <p>AI: {parseImageData(selectedImage.datefield).aiGenerator}</p>
                    <p>Prompt: {parseImageData(selectedImage.datefield).aiPrompt}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const currentChallenge = {
  title: "Reimagine a Historical Event",
  description: "Create artwork that reimagines a significant historical event with a creative twist. Consider alternative outcomes, modern perspectives, or artistic reinterpretation.",
  expiryDate: "2025-05-01",
  sampleImages: [{
    id: 1,
    title: "Moon Landing Reimagined",
    artist: "Zainab Khan",
    grade: "Grade IS2B",
    imageUrl: "https://i.ibb.co/m5JPMRGm/0-3-3.jpg"
  }]
};

const featuredPrompt = {
  title: "Dreamscapes: Reality Reimagined",
  description: "Create an artwork that blends elements of reality with surreal, dreamlike qualities. Consider using unexpected combinations, impossible physics, or fantastical elements in familiar settings.",
  tips: ["Start with a familiar scene, then add elements that couldn't exist in reality", "Play with scale - make small things enormous or large things tiny", "Experiment with impossible physics or dreamlike transitions between elements", "Consider unusual color palettes that evoke emotion or atmosphere"],
  exampleImageUrl: "https://i.ibb.co/vv1LQqZw/0-1.jpg",
  expiryDate: "2025-04-18"
};

const learnAiArtResources = {
  tutorials: [{
    title: "Creative Bloq's AI Art Tutorials",
    description: "A comprehensive guide covering tools like Midjourney, DALL·E 3, Stable Diffusion, and Adobe Firefly.",
    link: "https://www.creativebloq.com/features/ai-art-tutorials"
  }, {
    title: "AI Art Tutorials Website",
    description: "Offers a collection of tutorials, styles, techniques, and tips suitable for both novices and advanced users.",
    link: "https://ai-art-tutorials.com/"
  }, {
    title: "Adobe Firefly Guide",
    description: "Learn how to generate AI art using Adobe's tools, with step-by-step instructions on crafting prompts and refining images.",
    link: "https://www.adobe.com/products/firefly/discover/how-to-make-ai-art.html"
  }],
  videoTutorials: [{
    title: "Making AI Art: Absolute Beginner's Tutorial",
    description: "A YouTube tutorial that walks you through the basics of creating AI art.",
    link: "https://www.youtube.com/watch?v=hlWJHTlk1ME"
  }, {
    title: "Full Beginner's Guide to AI Art with MidJourney",
    description: "An in-depth video tutorial focusing on creating art using MidJourney.",
    link: "https://www.youtube.com/watch?v=NRrC0ZaZO_4"
  }],
  tools: [{
    title: "Midjourney",
    description: "An AI program that generates images from textual descriptions.",
    link: "https://en.wikipedia.org/wiki/Midjourney"
  }, {
    title: "DALL·E",
    description: "Developed by OpenAI, it creates images from text prompts.",
    link: "https://en.wikipedia.org/wiki/DALL-E"
  }, {
    title: "Stable Diffusion",
    description: "An open-source model for generating images from text.",
    link: "https://en.wikipedia.org/wiki/Stable_Diffusion"
  }, {
    title: "Artbreeder",
    description: "Allows users to blend images to create new artworks.",
    link: "https://en.wikipedia.org/wiki/Artbreeder"
  }],
  gifs: ["https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExYnNzd25oMW01dzh1OXNvY2l5NWVpeDI4MjB6MGF6YTlzejRnZTFsZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/nTbbt4dylR5LqEWvXD/giphy.gif", "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExdjJ6MGRrZTFsa2psZnExYXpvd2UwbHdxZmp3NGRxNHI3OTljcGgyOSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/M9OaZInwdnErACOzpr/giphy.gif", "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExYThkN3R5aDQ3b3l2czAxaWwyd2Y4cGliazkzZnRpcXlqdGdsdzkwYyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/L0fmbqu9Tv388MRuxL/giphy.gif", "https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExeGFnaWZicnhnYmt0cm9lajY0cWZrOHd2amF0Y3QwMzY1emwyem9kMiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/KUT1blBDudxezXFKEy/giphy.gif"]
};

const Index = () => {
  const [aiSubmissions, setAiSubmissions] = useState<ImageRecord[]>([]);
  const [handDrawnSubmissions, setHandDrawnSubmissions] = useState<ImageRecord[]>([]);
  const [competitionWinners, setCompetitionWinners] = useState<ImageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTypeDialog, setShowTypeDialog] = useState(false);
  const [filter, setFilter] = useState<"all" | "ai" | "handdrawn" | "compare">("all");
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [userStats, setUserStats] = useState<UserStats>(achievementStorage.getStats());
  // Gallery search + favorites filtering state for the Student Submissions area.
  const [searchQuery, setSearchQuery] = useState("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { favorites, count: favoritesCount } = useFavorites();
  const navigate = useNavigate();
  const heroCta = useExperiment(heroCtaExperiment);

  const progressPercentage = Math.min(100, Math.floor(userStats.points / 500 * 100));

  const openSubmitDialog = (source: string) => {
    heroCta.track("submit_cta_click", { source });
    setShowTypeDialog(true);
  };

  useEffect(() => {
    document.title = "LGS JTI ART SUBMISSIONS";
    setUserAchievements(achievementStorage.updateAchievements());
    setUserStats(achievementStorage.getStats());
  }, []);

  useEffect(() => {
    const loadSubmissions = async () => {
      try {
        setLoading(true);
        // Fetch all images instead of just the marked ones
        const data = await api.getImages();
        console.log('Received submissions:', data);
        
        const sortedSubmissions = data.reduce((acc: { ai: ImageRecord[], handDrawn: ImageRecord[], winners: ImageRecord[] }, submission: ImageRecord) => {
          try {
            // Only process images with a valid marking value
            const details = parseImageData(submission.datefield);
            if (submission.marking === true) {
              if (details.type === "ai") {
                acc.ai.push(submission);
              } else {
                acc.handDrawn.push(submission);
              }
              // Check if this is a competition winner
              if (details.fromCheckDashboard) {
                acc.winners.push(submission);
              }
            }
          } catch (error) {
            console.error('Error parsing submission data:', error, submission);
          }
          return acc;
        }, { ai: [], handDrawn: [], winners: [] });

        console.log('Sorted submissions:', sortedSubmissions);
        setAiSubmissions(sortedSubmissions.ai);
        setHandDrawnSubmissions(sortedSubmissions.handDrawn);
        setCompetitionWinners(sortedSubmissions.winners);
      } catch (error) {
        console.error('Failed to load submissions:', error);
      } finally {
        setTimeout(() => setLoading(false), 500);
      }
    };
    
    loadSubmissions();
  }, []);

  const handleTypeSelection = (type: "ai" | "handdrawn") => {
    setShowTypeDialog(false);
    heroCta.track("submit_started", { type });
    navigate(`/upload?type=${type}`);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  // Calculate challenge completion status based on user stats
  const challenges = [
    {
      id: 1,
      name: "Prompt Engineering",
      description: "Create an artwork using advanced prompt techniques",
      icon: <Target className="w-5 h-5" />,
      difficulty: "Medium",
      reward: 75,
      expiresIn: 5,
      completed: userStats.aiArtworksUploaded > 0
    },
    {
      id: 2,
      name: "Style Fusion",
      description: "Combine two distinct art styles in one AI creation",
      icon: <Flame className="w-5 h-5" />,
      difficulty: "Hard",
      reward: 100,
      expiresIn: 3,
      completed: userStats.aiGeneratorsUsed.length >= 2
    },
    {
      id: 3,
      name: "Weekly Theme Challenge",
      description: "Submit an artwork for this week's featured prompt",
      icon: <Gift className="w-5 h-5" />,
      difficulty: "Easy",
      reward: 50,
      expiresIn: 7,
      completed: userStats.weeklyThemesParticipated.length > 0
    }
  ];

  // Apply the free-text search and the "favorites only" toggle to a set of
  // submissions. Search matches the artwork title, student name or grade so a
  // visitor can find a piece however they remember it. Both filters are
  // additive and case-insensitive.
  const applyGalleryFilters = (submissions: ImageRecord[]): ImageRecord[] => {
    const query = searchQuery.trim().toLowerCase();
    return submissions.filter((submission) => {
      if (showFavoritesOnly && !favorites.has(submission.id)) {
        return false;
      }
      if (!query) return true;
      const details = parseImageData(submission.datefield);
      return [details.title, details.studentName, details.grade]
        .some((value) => (value || "").toLowerCase().includes(query));
    });
  };

  const filteredAiSubmissions = applyGalleryFilters(aiSubmissions);
  const filteredHandDrawnSubmissions = applyGalleryFilters(handDrawnSubmissions);
  const hasActiveGalleryFilter = searchQuery.trim().length > 0 || showFavoritesOnly;

  return (
    <div className="min-h-screen w-full overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70 -z-10" />
      
      {/* Hero Section */}
      <motion.header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 px-6 py-16 md:py-24 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
            Student Art Gallery
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Discover and celebrate the artistic talent of our students through their creative expressions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90"
              onClick={() => openSubmitDialog("hero")}
            >
              <Plus className="mr-2" />
              {heroCta.value?.label ?? "Submit Your Artwork"}
            </Button>
            <a href="https://www.writecream.com/ai-image-generator-free-no-sign-up/" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                <Wand2 className="mr-2" />
                Try AI Art Generator
              </Button>
            </a>
          </div>
        </motion.div>
      </motion.header>

      {/* Type Selection Dialog */}
      <Dialog open={showTypeDialog} onOpenChange={setShowTypeDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogTitle>Select Artwork Type</DialogTitle>
          <DialogDescription>
            Please specify the type of artwork you're submitting
          </DialogDescription>
          
          <div className="grid gap-4 py-4">
            <Button
              onClick={() => handleTypeSelection("ai")}
              variant="outline"
              className="w-full"
            >
              AI Generated Art
            </Button>
            <Button
              onClick={() => handleTypeSelection("handdrawn")}
              variant="outline"
              className="w-full"
            >
              Hand Drawn Art
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Current Challenge Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="relative z-10 px-6 py-12 bg-gradient-to-r from-purple-900/50 to-indigo-900/50"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Target className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-white">Current Challenge</h2>
          </div>
          
          <Card className="bg-black/30 border-primary/20 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
              <div className="md:col-span-2 p-6">
                <CardHeader className="p-0 pb-4">
                  <CardTitle className="text-2xl text-white">{currentChallenge.title}</CardTitle>
                  <div className="text-primary text-sm flex items-center mt-2">
                    <Calendar className="w-4 h-4 mr-2" />
                    Ends {new Date(currentChallenge.expiryDate).toLocaleDateString()}
                  </div>
                </CardHeader>
                
                <CardContent className="p-0 pb-6">
                  <p className="text-gray-300 mb-6">{currentChallenge.description}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                    {challenges.map(challenge => (
                      <div key={challenge.id} className={`p-4 rounded-lg ${challenge.completed ? 'bg-green-900/30 border border-green-500/30' : 'bg-black/50 border border-gray-700'}`}>
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-full ${challenge.completed ? 'bg-green-500/20' : 'bg-gray-800'}`}>
                            {challenge.icon}
                          </div>
                          <div>
                            <h4 className="font-medium text-white">{challenge.name}</h4>
                            <p className="text-xs text-gray-400 mt-1">{challenge.description}</p>
                            <div className="flex items-center justify-between mt-3">
                              <Badge variant={challenge.difficulty === "Easy" ? "outline" : challenge.difficulty === "Medium" ? "secondary" : "destructive"} className="text-xs">
                                {challenge.difficulty}
                              </Badge>
                              {challenge.completed ? (
                                <Badge variant="outline" className="bg-green-900/50 text-green-400 border-green-500/50">
                                  <CheckCircle className="w-3 h-3 mr-1" /> Complete
                                </Badge>
                              ) : (
                                <span className="text-xs text-primary">+{challenge.reward} pts</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                
                <CardFooter className="p-0 pt-2">
                  <Button 
                    className="bg-primary hover:bg-primary/90"
                    onClick={() => openSubmitDialog("current_challenge")}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Submit Your Entry
                  </Button>
                </CardFooter>
              </div>
              
              <div className="relative hidden md:block">
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent z-10" />
                <img 
                  src={currentChallenge.sampleImages[0].imageUrl} 
                  alt={currentChallenge.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </Card>
        </div>
      </motion.section>

      {/* Featured Prompt of the Week Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10 px-6 py-16 bg-gradient-to-r from-indigo-900/50 to-purple-900/50"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-white">Featured Prompt</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="bg-black/30 border-primary/20 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-2xl text-white">{featuredPrompt.title}</CardTitle>
                <div className="text-primary text-sm flex items-center mt-2">
                  <Calendar className="w-4 h-4 mr-2" />
                  Available until {new Date(featuredPrompt.expiryDate).toLocaleDateString()}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-gray-300">{featuredPrompt.description}</p>
                
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">Tips</h3>
                  <ul className="list-disc pl-5 text-gray-400 space-y-1">
                    {featuredPrompt.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
              
              <CardFooter>
                <Button
                  className="bg-primary hover:bg-primary/90"
                  onClick={() => openSubmitDialog("featured_prompt")}
                >
                  Submit Your Interpretation
                </Button>
              </CardFooter>
            </Card>
            
            <div className="relative h-[300px] lg:h-auto overflow-hidden rounded-lg">
              <img 
                src={featuredPrompt.exampleImageUrl} 
                alt={featuredPrompt.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white text-sm">Example artwork based on this prompt</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
      
      {/* Student Submissions Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="relative z-10 px-6 py-16"
      >
        <div className="max-w-6xl mx-auto mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BookOpen className="h-6 w-6 text-primary" />
              <h2 className="text-3xl font-bold text-white">Student Submissions</h2>
            </div>
            
            <ToggleGroup
              type="single"
              defaultValue="all"
              value={filter}
              onValueChange={(value) => value && setFilter(value as typeof filter)}
              className="bg-black/30 p-1 rounded-md"
            >
              <ToggleGroupItem value="all" className="text-xs px-3">All</ToggleGroupItem>
              <ToggleGroupItem value="ai" className="text-xs px-3">AI</ToggleGroupItem>
              <ToggleGroupItem value="handdrawn" className="text-xs px-3">Hand Drawn</ToggleGroupItem>
              <ToggleGroupItem value="compare" className="text-xs px-3">Compare</ToggleGroupItem>
            </ToggleGroup>
          </div>

          {/* Gallery search + favorites filter. Disabled in "compare" mode,
              which pits a single AI piece against a single hand-drawn one and
              therefore has nothing to search across. */}
          {filter !== "compare" && (
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, artist or grade..."
                  aria-label="Search submissions"
                  className="pl-9 pr-9 bg-black/30 border-gray-700 text-white placeholder:text-gray-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button
                type="button"
                variant={showFavoritesOnly ? "default" : "outline"}
                aria-pressed={showFavoritesOnly}
                onClick={() => setShowFavoritesOnly((prev) => !prev)}
                className={showFavoritesOnly ? "bg-primary hover:bg-primary/90" : "border-gray-700 text-white hover:bg-black/40"}
              >
                <Heart className={`mr-2 h-4 w-4 ${showFavoritesOnly ? "fill-current" : ""}`} />
                Favorites{favoritesCount > 0 ? ` (${favoritesCount})` : ""}
              </Button>
            </div>
          )}

          {filter === "compare" ? (
            <CompareStylesView
              aiArtworks={aiSubmissions}
              handDrawnArtworks={handDrawnSubmissions}
            />
          ) : filter === "ai" ? (
            <ArtworkGrid submissions={filteredAiSubmissions} title="AI Generated Artwork" />
          ) : filter === "handdrawn" ? (
            <ArtworkGrid submissions={filteredHandDrawnSubmissions} title="Hand Drawn Artwork" />
          ) : (
            <>
              {filteredAiSubmissions.length > 0 && (
                <div className="mb-20">
                  <ArtworkGrid submissions={filteredAiSubmissions} title="AI Generated Artwork" />
                </div>
              )}

              {filteredHandDrawnSubmissions.length > 0 && (
                <ArtworkGrid submissions={filteredHandDrawnSubmissions} title="Hand Drawn Artwork" />
              )}

              {/* Distinguish "no submissions exist yet" from "filters hid them all". */}
              {filteredAiSubmissions.length === 0 && filteredHandDrawnSubmissions.length === 0 && (
                hasActiveGalleryFilter ? (
                  <div className="text-center py-16">
                    <p className="text-gray-400 mb-4">
                      {showFavoritesOnly && favoritesCount === 0
                        ? "You haven't favorited any artwork yet. Tap the heart on a piece you love."
                        : "No artworks match your search."}
                    </p>
                    <Button
                      variant="outline"
                      className="border-gray-700 text-white hover:bg-black/40"
                      onClick={() => {
                        setSearchQuery("");
                        setShowFavoritesOnly(false);
                      }}
                    >
                      Clear filters
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <p className="text-gray-400 mb-4">No approved submissions found.</p>
                    <Button
                      className="bg-primary hover:bg-primary/90"
                      onClick={() => openSubmitDialog("empty_state")}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Be the first to submit
                    </Button>
                  </div>
                )
              )}
            </>
          )}
        </div>
      </motion.section>

      {/* Inspiration Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="relative z-10 px-6 py-16 bg-gradient-to-r from-purple-900/50 to-indigo-900/50"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-12">
            <Trophy className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-white">Inspiration Artwork</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {inspirationArtworks.map((artwork) => (
              <div key={artwork.id} className="group relative cursor-pointer overflow-hidden rounded-xl">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={artwork.imageUrl}
                    alt={artwork.title}
                    loading="lazy"
                    decoding="async"
                    className="object-cover w-full h-full transform transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-70 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-xl font-semibold text-white mb-1">{artwork.title}</h3>
                    <p className="text-gray-300">{artwork.artist}</p>
                    <p className="text-primary text-sm mt-1">{artwork.grade}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>
      
      {/* Learn AI Art Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="relative z-10 px-6 py-16"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-12">
            <Palette className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-white">Learn AI Art</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Tabs defaultValue="tutorials" className="w-full">
                <TabsList className="grid grid-cols-3 mb-8">
                  <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
                  <TabsTrigger value="videos">Videos</TabsTrigger>
                  <TabsTrigger value="tools">Tools</TabsTrigger>
                </TabsList>
                
                <TabsContent value="tutorials" className="space-y-6">
                  {learnAiArtResources.tutorials.map((tutorial, index) => (
                    <div key={index} className="bg-black/30 border border-gray-800 p-4 rounded-lg">
                      <h3 className="text-lg font-medium text-white mb-2">{tutorial.title}</h3>
                      <p className="text-gray-400 mb-3">{tutorial.description}</p>
                      <a 
                        href={tutorial.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 text-sm inline-flex items-center"
                      >
                        Learn More
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </TabsContent>
                
                <TabsContent value="videos" className="space-y-6">
                  {learnAiArtResources.videoTutorials.map((video, index) => (
                    <div key={index} className="bg-black/30 border border-gray-800 p-4 rounded-lg">
                      <h3 className="text-lg font-medium text-white mb-2">{video.title}</h3>
                      <p className="text-gray-400 mb-3">{video.description}</p>
                      <a 
                        href={video.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 text-sm inline-flex items-center"
                      >
                        Watch Tutorial
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </TabsContent>
                
                <TabsContent value="tools" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {learnAiArtResources.tools.map((tool, index) => (
                    <div key={index} className="bg-black/30 border border-gray-800 p-4 rounded-lg">
                      <h3 className="text-lg font-medium text-white mb-1">{tool.title}</h3>
                      <p className="text-gray-400 text-sm mb-3">{tool.description}</p>
                      <a 
                        href={tool.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 text-xs inline-flex items-center"
                      >
                        Learn More
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {learnAiArtResources.gifs.slice(0, 4).map((gif, index) => (
                <div key={index} className="aspect-square overflow-hidden rounded-lg">
                  <img src={gif} alt={`AI art example ${index + 1}`} loading="lazy" decoding="async" className="object-cover w-full h-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default Index;
