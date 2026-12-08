package com.cvgenerator.service;

import com.cvgenerator.entity.Summary;
import com.cvgenerator.entity.Tag;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.SummaryRepository;
import com.cvgenerator.repository.TagRepository;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.service.dto.SummaryDTO;
import com.cvgenerator.service.dto.TagDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import javax.swing.text.html.HTMLEditorKit;
import javax.swing.text.html.parser.ParserDelegator;
import java.io.IOException;
import java.io.StringReader;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SummaryService {
    private final SummaryRepository summaryRepository;
    private final UserRepository userRepository;
    private final TagRepository tagRepository;

    @Transactional(readOnly = true)
    public List<SummaryDTO> getMySummaries(String email) {
        return userRepository.findByEmail(email)
                .map(user -> summaryRepository.findByUserIdOrderByIdAsc(user.getId()).stream().map(this::toDto).toList())
                .orElseGet(List::of);
    }

    @Transactional
    public SummaryDTO createSummary(String email, SummaryDTO dto) {
        User user = lockAccount(email);
        Summary summary = new Summary();
        summary.setUser(user);
        if (dto.getContent() == null) throw new IllegalArgumentException("Escribe un resumen antes de guardarlo.");
        applyChanges(summary, dto);
        return toDto(summaryRepository.save(summary));
    }

    @Transactional
    public SummaryDTO updateSummary(String email, Long id, SummaryDTO dto) {
        User user = lockAccount(email);
        Summary summary = findSummary(id, user);
        applyChanges(summary, dto);
        return toDto(summary);
    }

    @Transactional
    public void deleteSummary(String email, Long id) {
        User user = lockAccount(email);
        summaryRepository.delete(findSummary(id, user));
    }

    private void applyChanges(Summary summary, SummaryDTO dto) {
        Long ownerId = summary.getUser().getId();
        if (dto.getContent() != null) {
            validateContent(dto.getContent());
            summary.setContent(dto.getContent());
        }
        if (dto.getTags() != null) {
            List<Tag> tags = findTags(dto.getTags(), ownerId);
            summary.getTags().clear();
            summary.getTags().addAll(tags);
        }
        if (dto.isActive()) {
            summaryRepository.findByUserIdAndIsActiveTrue(ownerId)
                    .forEach(other -> other.setActive(false));
        }
        summary.setActive(dto.isActive());
    }

    private List<Tag> findTags(List<TagDTO> dtos, Long ownerId) {
        List<Long> ids = dtos.stream()
                .filter(Objects::nonNull)
                .map(TagDTO::getId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        Map<Long, Tag> owned = tagRepository.findByUserIdAndIdIn(ownerId, ids).stream()
                .collect(Collectors.toMap(Tag::getId, Function.identity()));
        List<Tag> result = new ArrayList<>();
        for (Long id : ids) {
            Tag tag = owned.get(id);
            if (tag == null) {
                throw new IllegalArgumentException("No se encontró una etiqueta del resumen");
            }
            result.add(tag);
        }
        return result;
    }

    private User lockAccount(String email) {
        return userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new IllegalArgumentException("No se encontró la cuenta"));
    }

    private Summary findSummary(Long id, User user) {
        return summaryRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró el resumen."));
    }

    private static void validateContent(String html) {
        if (html.length() > 60_000) throw new IllegalArgumentException("El resumen es demasiado largo.");
        StringBuilder text = new StringBuilder();
        try {
            new ParserDelegator().parse(new StringReader(html), new HTMLEditorKit.ParserCallback() {
                @Override
                public void handleText(char[] value, int position) {
                    text.append(value);
                }
            }, true);
        } catch (IOException e) {
            throw new IllegalArgumentException("No se pudo leer el resumen.");
        }
        if (text.codePoints().noneMatch(ch -> !Character.isWhitespace(ch) && !Character.isSpaceChar(ch)
                && Character.getType(ch) != Character.FORMAT)) {
            throw new IllegalArgumentException("Escribe un resumen antes de guardarlo.");
        }
    }

    private SummaryDTO toDto(Summary summary) {
        Long ownerId = summary.getUser().getId();
        SummaryDTO dto = new SummaryDTO();
        dto.setId(summary.getId());
        dto.setContent(summary.getContent());
        dto.setActive(summary.isActive());
        dto.setTags(summary.getTags().stream()
                .filter(tag -> ownerId.equals(tag.getUser().getId()))
                .map(this::toTagDto)
                .toList());
        return dto;
    }

    private TagDTO toTagDto(Tag tag) {
        TagDTO dto = new TagDTO();
        dto.setId(tag.getId());
        dto.setName(tag.getTagName());
        dto.setColorCode(tag.getColorCode());
        return dto;
    }
}
