package com.cvgenerator.controller;

import com.cvgenerator.service.TagService;
import com.cvgenerator.service.dto.TagDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/tags")
public class TagController {

    @Autowired
    private TagService tagService;

    @GetMapping
    public ResponseEntity<List<TagDTO>> getAllTags(Principal principal) {
        return ResponseEntity.ok(tagService.getAllTags(principal.getName()));
    }

    @PostMapping
    public ResponseEntity<TagDTO> createTag(Principal principal, @RequestBody TagDTO dto) {
        return ResponseEntity.ok(tagService.createTag(principal.getName(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TagDTO> updateTag(Principal principal, @PathVariable Long id, @RequestBody TagDTO dto) {
        return ResponseEntity.ok(tagService.updateTag(principal.getName(), id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTag(Principal principal, @PathVariable Long id) {
        tagService.deleteTag(principal.getName(), id);
        return ResponseEntity.ok().build();
    }
}
