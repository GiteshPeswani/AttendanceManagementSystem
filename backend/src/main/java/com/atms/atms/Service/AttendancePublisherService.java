package com.atms.atms.Service;

import com.atms.atms.DTO.PresentMessageDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class AttendancePublisherService {
    public final String TOPIC="Notifications";
//    topic usually all caps hoga
    @Autowired
    KafkaTemplate<String,String> kafkaTemplate;


    @Autowired
    ObjectMapper objectMapper;

    public void publishAttendance(PresentMessageDTO presentMessageDTO){
        try{
            String jsonPayload=objectMapper.writeValueAsString(presentMessageDTO);
//            object ko stringify karke topic pe dalega
            System.out.println("kafka producer-> Publishing event to topic[" + TOPIC +"]: "+jsonPayload);
            this.kafkaTemplate.send(TOPIC,jsonPayload);
        } catch (Exception e) {
            System.out.println("kafka producer->Failed to Publish the event : "+e.getMessage());
        }
    }
    public void publish(String phoneNumber){
        kafkaTemplate.send(TOPIC,phoneNumber);
    }

}
