
"use client"

import { useState, FormEvent, useEffect, useRef, useCallback } from "react"
import { Bot, CornerDownLeft, Paperclip, Mic, X, Trash2, File as FileIcon, ScreenShare, Camera } from "lucide-react"
import html2canvas from 'html2canvas';

import { useSession } from "../session-provider"

import { TextShimmer } from "./text-shimmer"

import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { askAdminChatbot, askChatbot } from "@/lib/actions"
import { stripHtml, isSafeInput } from "@/lib/security"
import { Button } from "@/components/ui/button"
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
} from "@/components/ui/chat-bubble"
import { ChatInput } from "@/components/ui/chat-input"
import {
  ExpandableChat,
  ExpandableChatHeader,
  ExpandableChatBody,
  ExpandableChatFooter,
} from "@/components/ui/expandable-chat"
import { ChatMessageList } from "@/components/ui/chat-message-list"
import { useIsMobile } from "@/hooks/use-mobile"

type AttachedFile = {
  name: string;
  content: string;
  type: 'file' | 'screenshot';
};

export function Chatbot() {
  const { user } = useSession();
  const { toast } = useToast();
  const [messages, setMessages] = useState<{ id: number; content: string; role: 'user' | 'assistant' }[]>([]);
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  const isSuperAdmin = user?.role === 'Super Admin';
  const isMobile = useIsMobile();

  const getInitialMessage = () => ({
    id: 0,
    content: isSuperAdmin
      ? "Welcome, Super Admin. How can I assist you with platform management and technical details today? You can also upload a file or share a screenshot for context."
      : "Hello! I'm your EmailAmigo assistant. How can I help you get started or optimize your campaigns?",
    role: 'assistant' as 'assistant',
  });

  useEffect(() => {
    setMessages([getInitialMessage()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuperAdmin]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false; // Disable continuous for better mobile support
        recognition.interimResults = false; // Disable interim to prevent overwriting
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsRecording(true);
          toast({ title: 'Listening...', description: 'Speak now.' });
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          if (event.error !== 'no-speech') {
            toast({ variant: 'destructive', title: 'Voice Error', description: `Error: ${event.error}` });
          }
          setIsRecording(false);
        };

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput((prev) => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${transcript}` : transcript;
          });
        };

        recognitionRef.current = recognition;
      }
    }
  }, [toast]);

  const stopScreenSharing = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setIsSharingScreen(false);
    if (videoContainerRef.current) videoContainerRef.current.style.display = 'none';
    if (!isMobile) {
      toast({ title: "Screen Sharing Stopped" });
    }
  }, [toast, isMobile]);


  useEffect(() => {
    const videoContainer = videoContainerRef.current;
    if (!videoContainer) return;

    let isDragging = false;
    let offset = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      offset = {
        x: videoContainer.offsetLeft - e.clientX,
        y: videoContainer.offsetTop - e.clientY,
      };
      videoContainer.style.cursor = 'grabbing';
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      e.preventDefault();
      videoContainer.style.left = `${e.clientX + offset.x}px`;
      videoContainer.style.top = `${e.clientY + offset.y}px`;
    };

    const onMouseUp = () => {
      isDragging = false;
      videoContainer.style.cursor = 'grab';
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    videoContainer.addEventListener('mousedown', onMouseDown);

    return () => {
      videoContainer.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    // Security: Strip HTML to prevent injection
    let fullInput = stripHtml(input.trim());

    // Security: Check for malicious patterns
    if (!isSafeInput(fullInput)) {
      toast({
        variant: "destructive",
        title: "Security Alert",
        description: "Your message contains invalid characters or patterns."
      });
      return;
    }

    if (!fullInput && !attachedFile && !isSharingScreen) return;

    if (fullInput.toLowerCase() === 'stop' && isSharingScreen) {
      stopScreenSharing();
      setInput("");
      return;
    }

    let mediaType: 'file' | 'image' | undefined = undefined;
    let mediaContent: string | undefined = undefined;

    if (isSharingScreen && videoRef.current && !isMobile) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        mediaContent = canvas.toDataURL('image/jpeg');
        mediaType = 'image';
      }
      if (!fullInput) fullInput = 'What do you see on this screen? Please guide me.';
    } else if (attachedFile) {
      if (attachedFile.type === 'file') {
        fullInput += `\n\n--- File Content: ${attachedFile.name} ---\n${attachedFile.content}`;
      } else if (attachedFile.type === 'screenshot') {
        mediaType = 'image';
        mediaContent = attachedFile.content;
        if (!fullInput) fullInput = 'What do you see on this screen?';
      }
    }

    const userMessage = {
      id: messages.length + 1,
      content: fullInput, // Use sanitized input
      role: 'user' as 'user',
    };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages)
    setInput("")
    setAttachedFile(null);
    setIsLoading(true)

    try {
      const history = updatedMessages.slice(0, -1).map(m => ({ role: m.role, content: m.content }));

      const result = isSuperAdmin
        ? await askAdminChatbot(fullInput, history, mediaContent, mediaType)
        : await askChatbot(fullInput, history, mediaContent, mediaType);

      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          content: result.response,
          role: "assistant",
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          content: "Sorry, I am having trouble connecting. Please try again in a moment.",
          role: "assistant",
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setAttachedFile({ name: file.name, content: text, type: 'file' });
    };
    reader.onerror = () => {
      toast({
        variant: "destructive",
        title: "File Read Error",
        description: "Could not read the selected file."
      })
    }
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const handleScreenShareToggle = async () => {
    if (isSharingScreen && !isMobile) {
      stopScreenSharing();
      return;
    }

    if (isMobile) {
      // Mobile: Take a screenshot
      try {
        toast({ title: "Capturing Screen...", description: "Please wait." });
        const canvas = await html2canvas(document.body, {
          ignoreElements: (element) => {
            // Ignore the chatbot itself to avoid recursion if it's open
            return element.classList.contains('expandable-chat-window');
          }
        });
        const imageData = canvas.toDataURL('image/jpeg');
        setAttachedFile({
          name: `Screenshot-${new Date().toLocaleTimeString()}.jpg`,
          content: imageData,
          type: 'screenshot'
        });
        toast({ title: "Screenshot Captured", description: "Attached to your message." });
      } catch (error) {
        console.error("Screenshot error:", error);
        toast({
          variant: "destructive",
          title: "Screenshot Failed",
          description: "Could not capture the screen.",
        });
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { cursor: "always" } as any });
      mediaStreamRef.current = stream;
      if (videoRef.current && videoContainerRef.current) {
        videoRef.current.srcObject = stream;
        videoContainerRef.current.style.display = 'block';
        videoRef.current.play();
      }
      setIsSharingScreen(true);
      toast({ title: "Screen Sharing Started", description: 'The AI can now see your screen on each message you send. Type "stop" to end.' });

      // Handle stream stop from browser UI
      stream.getVideoTracks()[0].onended = () => {
        stopScreenSharing();
      };
    } catch (error) {
      console.error("Screen share error:", error);
      toast({
        variant: "destructive",
        title: "Screen Share Failed",
        description: "Could not start screen sharing. Please ensure permissions are granted.",
      });
    }
  }

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      toast({ variant: 'destructive', title: 'Not Supported', description: 'Your browser does not support voice recognition.' });
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleClearChat = () => {
    setMessages([getInitialMessage()]);
    setInput("");
    setAttachedFile(null);
    if (isSharingScreen) stopScreenSharing();
  }


  return (
    <div className="h-[600px] relative">
      <div
        ref={videoContainerRef}
        className="hidden fixed bottom-24 right-24 w-64 h-auto bg-black border-2 border-primary rounded-lg shadow-lg cursor-grab z-[100]"
        style={{ display: 'none' }}
      >
        <div className="relative">
          <video
            ref={videoRef}
            muted
            className="w-full h-full rounded-md"
          />
          <Button variant="ghost" size="icon" onClick={stopScreenSharing} className="absolute top-1 right-1 h-6 w-6 bg-black/50 hover:bg-black/80">
            <X className="h-4 w-4 text-white" />
          </Button>
        </div>
      </div>
      <ExpandableChat
        size="lg"
        position="bottom-right"
        icon={<Bot className="h-6 w-6" />}
      >
        <ExpandableChatHeader className="text-center justify-between">
          <div className="flex-1 text-center">
            <h1 className="text-xl font-semibold">Chat with AI ✨</h1>
            <p className="text-sm text-muted-foreground">
              {isSuperAdmin ? "Your Super Admin Assistant" : "Ask me anything about the platform"}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClearChat} className="absolute right-12 top-2.5">
            <Trash2 className="h-4 w-4" />
          </Button>
        </ExpandableChatHeader>

        <ExpandableChatBody>
          <ChatMessageList>
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                variant={message.role === "user" ? "sent" : "received"}
              >
                <ChatBubbleAvatar
                  className="h-8 w-8 shrink-0"
                  src={
                    message.role === "user"
                      ? ""
                      : "/logo.svg"
                  }
                  fallback={message.role === "user" ? (user?.displayName?.[0] || 'U') : "AI"}
                />
                <ChatBubbleMessage
                  variant={message.role === "user" ? "sent" : "received"}
                >
                  {message.content}
                </ChatBubbleMessage>
              </ChatBubble>
            ))}

            {isLoading && (
              <ChatBubble variant="received">
                <ChatBubbleAvatar
                  className="h-8 w-8 shrink-0"
                  src="/logo.svg"
                  fallback="AI"
                />
                <ChatBubbleMessage>
                  <TextShimmer className='font-mono text-sm'>
                    Thinking...
                  </TextShimmer>
                </ChatBubbleMessage>
              </ChatBubble>
            )}
          </ChatMessageList>
        </ExpandableChatBody>

        <ExpandableChatFooter>
          <form
            onSubmit={handleSubmit}
            className="relative rounded-lg border bg-background focus-within:ring-1 focus-within:ring-ring p-1"
          >
            {attachedFile && (
              <div className="px-3 pt-2">
                <div className="flex items-center gap-2 text-sm bg-muted p-2 rounded-md">
                  {attachedFile.type === 'file' ? <FileIcon className="h-4 w-4 text-muted-foreground" /> : <ScreenShare className="h-4 w-4 text-muted-foreground" />}
                  <span className="flex-1 truncate">{attachedFile.name}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setAttachedFile(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
            <ChatInput
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="min-h-12 resize-none rounded-lg bg-background border-0 p-3 shadow-none focus-visible:ring-0"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  handleSubmit(e);
                }
              }}
            />
            <div className="flex items-center p-3 pt-0 justify-between">
              <div className="flex">
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".txt,.md,.json,.js,.ts,.tsx,.css,.html"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach file"
                >
                  <Paperclip className="size-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={handleScreenShareToggle}
                  title={isMobile ? "Take Screenshot" : (isSharingScreen ? "Stop Sharing Screen" : "Share Screen")}
                  className={cn(isSharingScreen && !isMobile && 'text-primary animate-pulse')}
                >
                  {isMobile ? <Camera className="size-4" /> : <ScreenShare className="size-4" />}
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={toggleRecording}
                  className={cn(isRecording && "text-destructive animate-pulse")}
                  title="Use voice"
                >
                  <Mic className="size-4" />
                </Button>
              </div>
              <Button type="submit" size="sm" className="ml-auto gap-1.5" disabled={isLoading || (!input.trim() && !attachedFile && !isSharingScreen)}>
                {isLoading ? "Thinking..." : "Send Message"}
                {!isLoading && <CornerDownLeft className="size-3.5" />}
              </Button>
            </div>
          </form>
        </ExpandableChatFooter>
      </ExpandableChat>
    </div>
  )
}
