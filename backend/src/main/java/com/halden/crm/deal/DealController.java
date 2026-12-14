package com.halden.crm.deal;

import com.halden.crm.common.PageResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/deals")
public class DealController {

    private final DealService dealService;

    public DealController(DealService dealService) {
        this.dealService = dealService;
    }

    @GetMapping
    public PageResponse<DealDto> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) DealStage stage,
            @RequestParam(required = false) Long ownerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "500") int size
    ) {
        return dealService.list(q, stage, ownerId, page, size);
    }

    @GetMapping("/{id}")
    public DealDto get(@PathVariable Long id) {
        return dealService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DealDto create(@Valid @RequestBody DealInput input) {
        return dealService.create(input);
    }

    @PutMapping("/{id}")
    public DealDto update(@PathVariable Long id, @Valid @RequestBody DealInput input) {
        return dealService.update(id, input);
    }

    @PatchMapping("/{id}/stage")
    public DealDto updateStage(@PathVariable Long id, @Valid @RequestBody StageUpdate update) {
        return dealService.updateStage(id, update.stage());
    }

    @PatchMapping("/{id}/owner")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public DealDto reassignOwner(@PathVariable Long id, @Valid @RequestBody OwnerUpdate update) {
        return dealService.reassignOwner(id, update.ownerId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        dealService.delete(id);
    }
}
