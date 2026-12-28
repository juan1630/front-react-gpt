import { useState } from "react";
import {
  GptMessage,
  MyMessage,
  TextMesaageBox,
  TypingLoaders,
} from "../../components";
import { postQuestionsUseCase } from "../../../core/use-cases";

interface Messages {
  text: string;
  isGpt: boolean;
}
export default function AssistantPage() {
  const [isloading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Messages[]>([]);
  const [error, setError] = useState<string | null>(null);



  const handlePost = async (text: string) => {
    setIsLoading(true);
    setMessages((prev) => [...prev, { text, isGpt: false }]);
    const resp = await postQuestionsUseCase({ question: text })
    if (resp.ok) {
      setError(null);
      for (const reply of resp.data!) {
        if (reply.role === 'assistant') {
          setMessages((prev) => [...prev, { text: reply.content, isGpt: reply.role === 'assistant' }])
        }
      }
    } else {
      const message =
        resp.error instanceof Error
          ? resp.error.message
          : "Error en la respuesta del servidor";
      setError(message);
    }

    setIsLoading(false);
  };

  return error ? (
    <h2>{error}</h2>
  ) : (
    <div className="chat-container">
      <div className="chat-messages">
        <div className="grid grid-cols-12 gap-y-2">
          {/* Bienvenido */}
          <GptMessage text="Hola, soy sam en ¿qué te puedo ayudar?" />

          {messages.map((message, index) =>
            message.isGpt ? (
              <GptMessage key={index} text={message.text} />
            ) : (
              <MyMessage key={index} text={message.text} />
            )
          )}

          {isloading ? (
            <div className="col-start-1 col-end-12 fadein">
              <TypingLoaders className="fade-in" />
            </div>
          ) : null}
        </div>
      </div>
      <TextMesaageBox
        onSendMessage={handlePost}
        placeholder="Escribe lo que deseas"
        disabledCorrections={false}
      />
    </div>
  );
}
