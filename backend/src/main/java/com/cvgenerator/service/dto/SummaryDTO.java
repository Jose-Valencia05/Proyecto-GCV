package com.cvgenerator.service.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class SummaryDTO {
    private Long id;
    private String content;

    @JsonProperty("isActive")
    @JsonAlias("active")
    private boolean active;

    private List<TagDTO> tags;
}
