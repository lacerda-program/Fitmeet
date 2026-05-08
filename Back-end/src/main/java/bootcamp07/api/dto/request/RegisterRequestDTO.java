package bootcamp07.api.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequestDTO {

    @NotBlank(message = "Informe os campos obrigatórios corretamente.")
    private String name;

    @NotBlank(message = "Informe os campos obrigatórios corretamente.")
    @Email(message = "Informe os campos obrigatórios corretamente.")
    private String email;

    @NotBlank(message = "Informe os campos obrigatórios corretamente.")
    @Pattern(
            regexp = "\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}",
            message = "Informe os campos obrigatórios corretamente."
    )
    private String cpf;

    @NotBlank(message = "Informe os campos obrigatórios corretamente.")
    private String password;
}