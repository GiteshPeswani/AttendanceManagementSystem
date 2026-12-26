package com.atms.atms.Service;

import com.atms.atms.DTO.PresentMessageDTO;
import com.twilio.Twilio;
import com.twilio.exception.ApiException;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    @Value("${twilio.account.sid:}")
    private String SID;

    @Value("${twilio.auth.token:}")
    private String TOKEN;

    @Value("${twilio.phone.number:}")
    private String FROM_NUMBER;

    @PostConstruct
    void checkTwilioConfiguration() {
        List<String> missing = getMissingConfigKeys();
        if (!missing.isEmpty()) {
            log.warn("Twilio notification service is missing required environment variable(s): {}. " +
                    "SMS/WhatsApp notifications will fail until these are configured.", String.join(", ", missing));
        }
    }

    private List<String> getMissingConfigKeys() {
        List<String> missing = new ArrayList<>();
        if (isBlankOrPlaceholder(SID)) {
            missing.add("TWILIO_ACCOUNT_SID");
        }
        if (isBlankOrPlaceholder(TOKEN)) {
            missing.add("TWILIO_AUTH_TOKEN");
        }
        if (isBlankOrPlaceholder(FROM_NUMBER)) {
            missing.add("TWILIO_PHONE_NUMBER");
        }
        return missing;
    }

    private boolean isBlankOrPlaceholder(String value) {
        if (value == null || value.isBlank()) {
            return true;
        }
        String trimmed = value.trim();
        return trimmed.startsWith("your_") || trimmed.startsWith("<") || trimmed.startsWith("${");
    }

    private void validateConfiguration() {
        List<String> missing = getMissingConfigKeys();
        if (!missing.isEmpty()) {
            throw new IllegalStateException(
                    "Missing required Twilio environment variable(s): " + String.join(", ", missing)
            );
        }
    }

    public void sendMessage(PresentMessageDTO presentMessageDTO) {
        validateConfiguration();

        Twilio.init(SID.trim(), TOKEN.trim());

        String rawPhone = presentMessageDTO.getPhone() == null ? "" : presentMessageDTO.getPhone().trim().replaceAll("[^0-9]", "");
        String toNumber = rawPhone.startsWith("91") && rawPhone.length() == 12 ? "+" + rawPhone : "+91" + rawPhone;
        String configuredFrom = FROM_NUMBER.trim();
        String fromNumber = configuredFrom.startsWith("+") ? configuredFrom : "+" + configuredFrom;
        boolean useWhatsApp = "+14155238886".equals(fromNumber);
        String toEndpoint = (useWhatsApp ? "whatsapp:" : "") + toNumber;
        String fromEndpoint = (useWhatsApp ? "whatsapp:" : "") + fromNumber;
        String body = String.format(
                "Your child %s (%s) of %s is present for %s under the guidance of %s.",
                presentMessageDTO.getFullName(),
                presentMessageDTO.getRollNumber(),
                presentMessageDTO.getDepartment(),
                presentMessageDTO.getSubjectName(),
                presentMessageDTO.getTeacherName()
        );

        try {
            Message.creator(
                    new PhoneNumber(toEndpoint),
                    new PhoneNumber(fromEndpoint),
                    body
            ).create();
        } catch (ApiException e) {
            log.error("[Twilio Error] code={}, status={}, moreInfo={}", e.getCode(), e.getStatusCode(), e.getMoreInfo());
            throw e;
        }
    }
}
