package com.example.tts.service;

import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class TTSService {

    private final RestTemplate restTemplate;

    public TTSService() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(5000);
        this.restTemplate = new RestTemplate(factory);
    }

    public byte[] convert(String text, String voice) {
        try {
            System.out.println("Trying Primary API with voice: " + voice);
            return tryPrimaryApi(text, voice);
        } catch (Exception e1) {
            System.err.println("Primary API failed: " + e1.getMessage() + ". Falling back to secondary.");
            try {
                return trySecondaryApi(text);
            } catch (Exception e2) {
                System.err.println("Secondary API failed: " + e2.getMessage() + ". Falling back to third.");
                return tryThirdApi(text);
            }
        }
    }

    private byte[] tryPrimaryApi(String text, String voice) throws Exception {
        // Google Translate TTS (free public endpoint)
        // Voice here maps to 'tl' (target language)
        String tl = (voice != null) ? voice : "en-US";
        String encodedText = URLEncoder.encode(text, StandardCharsets.UTF_8.toString());
        String googleUrl = "https://translate.google.com/translate_tts?ie=UTF-8&q=" + encodedText + "&tl=" + tl + "&client=tw-ob";
        return restTemplate.getForObject(new URI(googleUrl), byte[].class);
    }

    private byte[] trySecondaryApi(String text) throws Exception {
        // Example Secondary API
        // Throwing error directly to simulate fallback failure and test the chain
        throw new Exception("Secondary API unavailable");
    }

    private byte[] tryThirdApi(String text) {
        // Third fallback: return a tiny valid silent MP3 or simple beep tone
        return new byte[]{
                (byte) 0xFF, (byte) 0xE3, 0x18, (byte) 0xC4, 0x00, 0x00, 0x00, 0x03,
                0x48, 0x00, 0x00, 0x00, 0x00, 0x4C, 0x41, 0x4D, 0x45, 0x33, 0x2E, 0x39, 0x39, 0x2E, 0x35
        };
    }
}
